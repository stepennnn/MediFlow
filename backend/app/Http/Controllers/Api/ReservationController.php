<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Clinic;
use App\Models\Reservation;
use App\Models\Schedule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ReservationController extends Controller
{
    private const QUEUE_PREFIXES = [
        'POLI-UMUM' => 'U',
        'POLI-GIGI' => 'C',
        'POLI-ANAK' => 'B',
        'POLI-PD' => 'A',
        'POLI-JANTUNG' => 'J',
        'POLI-KANDUNGAN' => 'K',
    ];

    public function index(Request $request): JsonResponse
    {
        $reservations = Reservation::with(['clinic', 'doctor', 'schedule'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get()
            ->map(fn (Reservation $reservation) => $this->formatPatientReservation($reservation));

        return $this->successResponse(
            $reservations->values(),
            'Daftar reservasi pasien berhasil diambil.',
            200,
            ['total' => $reservations->count()]
        );
    }

    public function show(Request $request, string $code): JsonResponse
    {
        $cleanCode = ltrim($code, '#');

        $reservation = Reservation::with(['clinic', 'doctor', 'schedule'])
            ->where('booking_code', $cleanCode)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        return $this->successResponse(
            $this->formatPatientReservation($reservation),
            'Detail tiket reservasi berhasil diambil.'
        );
    }

    public function store(Request $request): JsonResponse
    {
        if (! $request->has('schedule_id') && $request->has('scheduleId')) {
            $request->merge(['schedule_id' => $request->input('scheduleId')]);
        }

        if (! $request->has('patient_name') && $request->has('patientName')) {
            $request->merge(['patient_name' => $request->input('patientName')]);
        }

        $validated = $request->validate([
            'schedule_id' => ['required', 'integer', 'exists:schedules,id'],
            'patient_name' => ['nullable', 'string', 'max:255'],
            'mrn' => ['nullable', 'string', 'max:100'],
        ], [
            'schedule_id.required' => 'Jadwal praktik wajib dipilih.',
            'schedule_id.exists' => 'Jadwal praktik yang dipilih tidak ditemukan.',
        ]);

        return DB::transaction(function () use ($request, $validated): JsonResponse {
            /** @var Schedule $schedule */
            $schedule = Schedule::with(['doctor', 'clinic'])
                ->whereKey($validated['schedule_id'])
                ->lockForUpdate()
                ->firstOrFail();

            if ($schedule->date->lt(today())) {
                return $this->errorResponse(
                    'Jadwal praktik yang dipilih sudah melewati tanggal hari ini.',
                    422,
                    ['schedule_id' => ['Jadwal praktik yang dipilih sudah melewati tanggal hari ini.']]
                );
            }

            if ($schedule->doctor?->status !== 'Aktif') {
                return $this->errorResponse(
                    'Dokter pada jadwal praktik ini sedang tidak aktif.',
                    422,
                    ['schedule_id' => ['Dokter pada jadwal praktik ini sedang tidak aktif.']]
                );
            }

            if ($schedule->clinic?->status !== 'Aktif') {
                return $this->errorResponse(
                    'Poliklinik pada jadwal praktik ini sedang tidak aktif.',
                    422,
                    ['schedule_id' => ['Poliklinik pada jadwal praktik ini sedang tidak aktif.']]
                );
            }

            if (in_array($schedule->status, ['Tutup', 'Libur', 'Selesai', 'Penuh'], true)) {
                return $this->errorResponse(
                    'Jadwal praktik sedang tidak tersedia untuk reservasi.',
                    422,
                    ['schedule_id' => ['Jadwal praktik sedang tidak tersedia untuk reservasi.']]
                );
            }

            $duplicate = Reservation::query()
                ->where('user_id', $request->user()->id)
                ->where('schedule_id', $schedule->id)
                ->whereNotIn('status', ['cancelled', 'canceled'])
                ->exists();

            if ($duplicate) {
                return $this->errorResponse(
                    'Anda sudah memiliki reservasi aktif pada jadwal praktik ini.',
                    422,
                    ['schedule_id' => ['Anda sudah memiliki reservasi aktif pada jadwal praktik ini.']]
                );
            }

            if ($schedule->filled >= $schedule->quota) {
                return $this->errorResponse(
                    'Kuota jadwal praktik sudah penuh.',
                    422,
                    ['schedule_id' => ['Kuota jadwal praktik sudah penuh.']]
                );
            }

            /** @var Clinic $clinic */
            $clinic = Clinic::whereKey($schedule->clinic_id)->lockForUpdate()->firstOrFail();
            $doctor = $schedule->doctor;
            $dateString = $schedule->date->format('Y-m-d');

            $existingQueueNumbers = Reservation::query()
                ->where('clinic_id', $clinic->id)
                ->whereDate('appointment_date', $dateString)
                ->lockForUpdate()
                ->pluck('queue_number');

            $lastNumber = 0;
            foreach ($existingQueueNumbers as $existingQueueNumber) {
                if (preg_match('/-(\d+)$/', (string) $existingQueueNumber, $matches)) {
                    $lastNumber = max($lastNumber, (int) $matches[1]);
                }
            }

            $prefix = self::QUEUE_PREFIXES[$clinic->clinic_code] ?? strtoupper(substr($clinic->clinic_code, 0, 1));
            $queueNumber = $prefix.'-'.str_pad((string) ($lastNumber + 1), 3, '0', STR_PAD_LEFT);

            $timeSlot = substr((string) $schedule->start_time, 0, 5)
                .' - '.substr((string) $schedule->end_time, 0, 5).' WIB';

            $reservation = Reservation::create([
                'user_id' => $request->user()->id,
                'clinic_id' => $clinic->id,
                'doctor_id' => $doctor->id,
                'schedule_id' => $schedule->id,
                'booking_code' => 'MF-'.Str::upper(Str::random(8)),
                'queue_number' => $queueNumber,
                'appointment_date' => $dateString,
                'session_label' => $schedule->session_name,
                'time_slot' => $timeSlot,
                'status' => 'confirmed',
                'queue_status' => 'waiting',
                'fee' => (int) ($doctor->fee ?: $clinic->fee),
                'patient_name' => $validated['patient_name'] ?? $request->user()->name,
                'mrn' => $validated['mrn'] ?? $request->user()->mrn,
            ]);

            $schedule->filled = (int) $schedule->filled + 1;
            $schedule->status = $this->resolveScheduleStatus($schedule);
            $schedule->save();

            $reservation->load(['clinic', 'doctor', 'schedule']);

            return $this->successResponse(
                $this->formatPatientReservation($reservation),
                'Reservasi berhasil dibuat.',
                201
            );
        });
    }

    public function cancel(Request $request, Reservation $reservation): JsonResponse
    {
        if ((int) $reservation->user_id !== (int) $request->user()->id) {
            return $this->errorResponse('Anda tidak memiliki akses untuk membatalkan reservasi ini.', 403);
        }

        return DB::transaction(function () use ($reservation): JsonResponse {
            /** @var Reservation $lockedReservation */
            $lockedReservation = Reservation::whereKey($reservation->id)->lockForUpdate()->firstOrFail();

            if (in_array(strtolower($lockedReservation->status), ['cancelled', 'canceled'], true)) {
                return $this->errorResponse('Reservasi sudah dibatalkan sebelumnya.', 409);
            }

            if (strtolower($lockedReservation->status) === 'completed') {
                return $this->errorResponse('Reservasi yang sudah selesai tidak dapat dibatalkan.', 409);
            }

            /** @var Schedule $schedule */
            $schedule = Schedule::whereKey($lockedReservation->schedule_id)->lockForUpdate()->firstOrFail();

            $lockedReservation->update([
                'status' => 'cancelled',
                'queue_status' => 'cancelled',
            ]);

            $schedule->filled = max(0, (int) $schedule->filled - 1);
            $schedule->status = $this->resolveScheduleStatus($schedule);
            $schedule->save();

            $lockedReservation->load(['clinic', 'doctor', 'schedule']);

            return $this->successResponse(
                $this->formatPatientReservation($lockedReservation),
                'Reservasi berhasil dibatalkan dan kuota jadwal telah diperbarui.'
            );
        });
    }

    public function staffIndex(Request $request): JsonResponse
    {
        $query = Reservation::with(['clinic', 'doctor', 'user', 'schedule'])->latest();

        if ($request->filled('search')) {
            $search = trim((string) $request->query('search'));
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('booking_code', 'like', "%{$search}%")
                    ->orWhere('patient_name', 'like', "%{$search}%")
                    ->orWhere('queue_number', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status') && $request->query('status') !== 'ALL') {
            $query->where('status', $this->normalizeReservationStatus((string) $request->query('status')));
        }

        if ($request->filled('date')) {
            $query->whereDate('appointment_date', (string) $request->query('date'));
        }

        $reservations = $query->get()->map(fn (Reservation $reservation) => $this->formatStaffReservation($reservation));

        return $this->successResponse(
            $reservations->values(),
            'Daftar reservasi berhasil diambil.',
            200,
            ['total' => $reservations->count()]
        );
    }

    public function staffUpdate(Request $request, Reservation $reservation): JsonResponse
    {
        $validated = $request->validate([
            'status' => [
                'required',
                'string',
                Rule::in([
                    'pending', 'confirmed', 'checked_in', 'completed', 'cancelled',
                    'Menunggu', 'Terkonfirmasi', 'Check-In', 'Selesai', 'Dibatalkan',
                ]),
            ],
        ]);

        $nextStatus = $this->normalizeReservationStatus($validated['status']);

        return DB::transaction(function () use ($reservation, $nextStatus): JsonResponse {
            /** @var Reservation $lockedReservation */
            $lockedReservation = Reservation::whereKey($reservation->id)->lockForUpdate()->firstOrFail();
            /** @var Schedule $schedule */
            $schedule = Schedule::whereKey($lockedReservation->schedule_id)->lockForUpdate()->firstOrFail();

            $currentStatus = strtolower($lockedReservation->status);
            $wasCancelled = in_array($currentStatus, ['cancelled', 'canceled'], true);
            $willBeCancelled = $nextStatus === 'cancelled';

            if ($currentStatus === 'completed' && $willBeCancelled) {
                return $this->errorResponse(
                    'Reservasi yang sudah selesai tidak dapat dibatalkan.',
                    409
                );
            }

            if (
                in_array($nextStatus, ['checked_in', 'completed'], true)
                && $lockedReservation->appointment_date
                && $lockedReservation->appointment_date->gt(today())
            ) {
                return $this->errorResponse(
                    'Reservasi untuk tanggal mendatang belum dapat di-check-in atau diselesaikan sebelum tanggal kunjungannya.',
                    409
                );
            }

            if (! $wasCancelled && $willBeCancelled) {
                $schedule->filled = max(0, (int) $schedule->filled - 1);
                $schedule->status = $this->resolveScheduleStatus($schedule);
                $schedule->save();
                $lockedReservation->queue_status = 'cancelled';
            } elseif ($wasCancelled && ! $willBeCancelled) {
                if ($schedule->filled >= $schedule->quota) {
                    return $this->errorResponse(
                        'Tidak dapat mengaktifkan kembali reservasi karena kuota jadwal sudah penuh.',
                        409
                    );
                }
                $schedule->filled = (int) $schedule->filled + 1;
                $schedule->status = $this->resolveScheduleStatus($schedule);
                $schedule->save();
                $lockedReservation->queue_status = 'waiting';
            }

            $lockedReservation->status = $nextStatus;
            if ($nextStatus === 'completed') {
                $lockedReservation->queue_status = 'completed';
            }
            $lockedReservation->save();
            $lockedReservation->load(['clinic', 'doctor', 'user', 'schedule']);

            return $this->successResponse(
                $this->formatStaffReservation($lockedReservation),
                'Status reservasi berhasil diperbarui.'
            );
        });
    }

    private function resolveScheduleStatus(Schedule $schedule): string
    {
        if (in_array($schedule->status, ['Tutup', 'Libur', 'Selesai'], true)) {
            return $schedule->status;
        }

        $remaining = max(0, (int) $schedule->quota - (int) $schedule->filled);
        if ($remaining <= 0) {
            return 'Penuh';
        }
        if ($remaining <= 3) {
            return 'Hampir Penuh';
        }

        return 'Tersedia';
    }

    private function normalizeReservationStatus(string $status): string
    {
        return match (strtolower(trim($status))) {
            'menunggu', 'pending' => 'pending',
            'terkonfirmasi', 'dikonfirmasi', 'confirmed' => 'confirmed',
            'check-in', 'checked_in' => 'checked_in',
            'selesai', 'completed' => 'completed',
            'dibatalkan', 'cancelled', 'canceled' => 'cancelled',
            default => strtolower(trim($status)),
        };
    }

    /**
     * @return array<string, mixed>
     */
    private function formatPatientReservation(Reservation $reservation): array
    {
        return [
            'id' => (int) $reservation->id,
            'schedule_id' => (int) $reservation->schedule_id,
            'booking_code' => '#'.$reservation->booking_code,
            'queue_number' => $reservation->queue_number,
            'patient_name' => $reservation->patient_name,
            'mrn' => $reservation->mrn,
            'clinic_id' => (int) $reservation->clinic_id,
            'clinic_code' => $reservation->clinic?->clinic_code,
            'clinic_name' => $reservation->clinic?->name ?? '-',
            'doctor_id' => (int) $reservation->doctor_id,
            'doctor_code' => $reservation->doctor?->doctor_code,
            'doctor_name' => $reservation->doctor?->name ?? '-',
            'room' => $reservation->schedule?->room ?? $reservation->doctor?->room ?? $reservation->clinic?->room ?? '-',
            'date' => $reservation->appointment_date?->format('Y-m-d'),
            'session_label' => $reservation->session_label,
            'time_slot' => $reservation->time_slot,
            'status' => $reservation->status,
            'queue_status' => $reservation->queue_status,
            'fee' => (int) $reservation->fee,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formatStaffReservation(Reservation $reservation): array
    {
        $statusMap = [
            'pending' => 'Menunggu',
            'confirmed' => 'Terkonfirmasi',
            'checked_in' => 'Check-In',
            'completed' => 'Selesai',
            'cancelled' => 'Dibatalkan',
            'canceled' => 'Dibatalkan',
        ];

        $queueStatusMap = [
            'waiting' => 'Menunggu',
            'calling' => 'Sedang Dipanggil',
            'examining' => 'Sedang Diperiksa',
            'completed' => 'Selesai',
            'skipped' => 'Dilewati',
            'cancelled' => 'Dibatalkan',
        ];

        return [
            'id' => (int) $reservation->id,
            'schedule_id' => (int) $reservation->schedule_id,
            'booking_code' => $reservation->booking_code,
            'queue_number' => $reservation->queue_number,
            'patient_name' => $reservation->patient_name ?? $reservation->user?->name ?? '-',
            'mrn' => $reservation->mrn ?? '',
            'doctor_id' => (int) $reservation->doctor_id,
            'doctor_name' => $reservation->doctor?->name ?? '-',
            'clinic_id' => (int) $reservation->clinic_id,
            'clinic_name' => $reservation->clinic?->name ?? '-',
            'room' => $reservation->schedule?->room ?? $reservation->clinic?->room ?? '-',
            'date' => $reservation->appointment_date?->format('Y-m-d'),
            'session_name' => $reservation->session_label ?? 'Sesi Pagi',
            'time_slot' => $reservation->time_slot ?? '-',
            'status' => $statusMap[strtolower($reservation->status)] ?? $reservation->status,
            'queue_status' => $queueStatusMap[strtolower($reservation->queue_status)] ?? $reservation->queue_status,
            'fee' => (int) $reservation->fee,
        ];
    }
}
