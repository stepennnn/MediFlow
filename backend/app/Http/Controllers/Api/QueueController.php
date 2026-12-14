<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Clinic;
use App\Models\Reservation;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class QueueController extends Controller
{
    public function panels(): JsonResponse
    {
        $clinics = Clinic::with('doctors')->where('status', 'Aktif')->get();

        $panels = $clinics->map(function (Clinic $clinic, int $index) {
            $reservations = Reservation::with('doctor')
                ->where('clinic_id', $clinic->id)
                ->whereDate('appointment_date', today())
                ->whereIn('queue_status', ['waiting', 'calling'])
                ->orderBy('queue_number')
                ->get();

            $current = $reservations->firstWhere('queue_status', 'calling');
            $next = $reservations->firstWhere('queue_status', 'waiting');
            $doctor = $current?->doctor ?? $next?->doctor ?? $clinic->doctors->first();

            return [
                'id' => 'PANEL-'.($index + 1),
                'clinic_id' => (int) $clinic->id,
                'clinic_code' => $clinic->clinic_code,
                'clinic_name' => $clinic->name,
                'current_number' => $current?->queue_number,
                'next_number' => $next?->queue_number,
                'room' => $doctor?->room ?? $clinic->room,
                'remaining' => $reservations->where('queue_status', 'waiting')->count(),
                'doctor_name' => $doctor?->name,
            ];
        })->values();

        return $this->successResponse(
            $panels,
            'Panel antrean langsung berhasil diambil.',
            200,
            ['total' => $panels->count()]
        );
    }

    public function lookup(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string'],
        ], [
            'code.required' => 'Kode booking wajib diisi.',
        ]);

        $code = ltrim(trim($validated['code']), '#');

        $reservation = Reservation::with(['clinic', 'doctor', 'schedule'])
            ->where('booking_code', $code)
            ->firstOrFail();

        $queue = Reservation::query()
            ->where('schedule_id', $reservation->schedule_id)
            ->whereIn('queue_status', ['waiting', 'calling'])
            ->orderBy('queue_number')
            ->get();

        $currentCalling = $queue->firstWhere('queue_status', 'calling')?->queue_number;
        $nextQueue = $queue->firstWhere('queue_status', 'waiting')?->queue_number;
        $aheadCount = $queue
            ->where('queue_status', 'waiting')
            ->where('queue_number', '<', $reservation->queue_number)
            ->count();

        return $this->successResponse([
            'booking_code' => '#'.$reservation->booking_code,
            'queue_number' => $reservation->queue_number,
            'patient_name' => $this->maskPatientName($reservation->patient_name),
            'mrn' => $this->maskMrn($reservation->mrn),
            'clinic_id' => (int) $reservation->clinic_id,
            'clinic_code' => $reservation->clinic?->clinic_code,
            'clinic_name' => $reservation->clinic?->name ?? '-',
            'doctor_name' => $reservation->doctor?->name ?? '-',
            'room' => $reservation->schedule?->room ?? $reservation->doctor?->room ?? $reservation->clinic?->room ?? '-',
            'reservation_status' => $reservation->status,
            'queue_status' => $reservation->queue_status,
            'date' => $reservation->appointment_date?->format('Y-m-d'),
            'session_label' => $reservation->session_label,
            'time_slot' => $reservation->time_slot,
            'current_calling' => $currentCalling,
            'next_queue' => $nextQueue,
            'ahead_count' => $aheadCount,
            'fee' => (int) $reservation->fee,
        ], 'Status antrean booking berhasil ditemukan.');
    }

    public function staffIndex(Request $request): JsonResponse
    {
        $targetDate = $this->resolveValidatedDate($request, $request->query('date'));

        $query = Reservation::with(['clinic', 'doctor', 'schedule'])
            ->whereDate('appointment_date', $targetDate)
            ->whereNotIn('status', ['cancelled', 'canceled']);

        $clinicFilter = $request->query('clinic_id', $request->query('serviceId'));
        if ($clinicFilter !== null && $clinicFilter !== '' && $clinicFilter !== 'ALL') {
            $query->where('clinic_id', (int) $clinicFilter);
        }

        $reservations = $query
            ->orderBy('queue_number')
            ->get();

        $items = $reservations->map(fn (Reservation $reservation) => $this->formatStaffQueueItem($reservation))->values();

        return $this->successResponse(
            $items,
            'Daftar antrean petugas berhasil diambil.',
            200,
            ['total' => $items->count()]
        );
    }

    public function updateStatus(Request $request, Reservation $reservation): JsonResponse
    {
        $validated = $request->validate([
            'status' => [
                'required',
                'string',
                Rule::in([
                    'waiting', 'calling', 'examining', 'completed', 'skipped',
                    'Menunggu', 'Sedang Dipanggil', 'Sedang Diperiksa', 'Selesai', 'Dilewati',
                ]),
            ],
        ]);

        if (in_array(strtolower($reservation->status), ['cancelled', 'canceled'], true)) {
            return $this->errorResponse('Antrean dari reservasi yang dibatalkan tidak dapat diubah.', 409);
        }

        if ($reservation->appointment_date && $reservation->appointment_date->gt(today())) {
            return $this->errorResponse(
                'Reservasi untuk tanggal mendatang belum dapat diproses sebelum tanggal kunjungannya.',
                409
            );
        }

        if ($reservation->appointment_date && $reservation->appointment_date->lt(today())) {
            return $this->errorResponse(
                'Antrean untuk tanggal lampau tidak dapat diubah statusnya.',
                409
            );
        }

        $nextQueueStatus = $this->normalizeQueueStatus($validated['status']);

        return DB::transaction(function () use ($reservation, $nextQueueStatus): JsonResponse {
            if ($nextQueueStatus === 'calling') {
                Reservation::query()
                    ->where('clinic_id', $reservation->clinic_id)
                    ->whereDate('appointment_date', $reservation->appointment_date)
                    ->where('queue_status', 'calling')
                    ->where('id', '!=', $reservation->id)
                    ->update(['queue_status' => 'waiting']);
            }

            $reservation->queue_status = $nextQueueStatus;
            if ($nextQueueStatus === 'completed') {
                $reservation->status = 'completed';
            } elseif (in_array($nextQueueStatus, ['calling', 'examining'], true) && $reservation->status === 'confirmed') {
                $reservation->status = 'checked_in';
            }
            $reservation->save();

            $reservation->load(['clinic', 'doctor', 'schedule']);

            return $this->successResponse(
                $this->formatStaffQueueItem($reservation),
                'Status antrean berhasil diperbarui.'
            );
        });
    }

    public function callNext(Request $request): JsonResponse
    {
        $clinicFilter = $request->input('clinic_id', $request->input('serviceId', 'ALL'));
        $targetDate = $this->resolveValidatedDate($request, $request->input('date'));
        $parsedDate = Carbon::createFromFormat('Y-m-d', $targetDate)->startOfDay();

        if ($parsedDate->gt(today())) {
            return $this->errorResponse(
                'Antrean untuk tanggal mendatang belum dapat dipanggil pada hari ini.',
                409
            );
        }

        if ($parsedDate->lt(today())) {
            return $this->errorResponse(
                'Antrean untuk tanggal lampau tidak dapat dipanggil.',
                409
            );
        }

        return DB::transaction(function () use ($clinicFilter, $targetDate): JsonResponse {
            $query = Reservation::with(['clinic', 'doctor', 'schedule'])
                ->whereDate('appointment_date', $targetDate)
                ->where('queue_status', 'waiting')
                ->whereNotIn('status', ['cancelled', 'canceled'])
                ->orderBy('queue_number');

            if ($clinicFilter !== null && $clinicFilter !== '' && $clinicFilter !== 'ALL') {
                $query->where('clinic_id', (int) $clinicFilter);
            }

            $nextCandidate = $query->lockForUpdate()->first();

            if (! $nextCandidate) {
                return $this->errorResponse(
                    'Tidak ada pasien dalam status Menunggu pada poliklinik terpilih.',
                    404
                );
            }

            Reservation::query()
                ->where('clinic_id', $nextCandidate->clinic_id)
                ->whereDate('appointment_date', $nextCandidate->appointment_date)
                ->where('queue_status', 'calling')
                ->where('id', '!=', $nextCandidate->id)
                ->update(['queue_status' => 'skipped']);

            $nextCandidate->queue_status = 'calling';
            if ($nextCandidate->status === 'confirmed') {
                $nextCandidate->status = 'checked_in';
            }
            $nextCandidate->save();

            return $this->successResponse(
                $this->formatStaffQueueItem($nextCandidate),
                'Antrean berikutnya berhasil dipanggil.'
            );
        });
    }

    private function resolveValidatedDate(Request $request, mixed $rawDate): string
    {
        if ($rawDate === null) {
            return today()->toDateString();
        }

        $trimmed = trim((string) $rawDate);
        if ($trimmed === '' || strtoupper($trimmed) === 'ALL') {
            return today()->toDateString();
        }

        $request->validate([
            'date' => ['date_format:Y-m-d'],
        ], [
            'date.date_format' => 'Format tanggal tidak valid. Gunakan format YYYY-MM-DD.',
        ]);

        return $trimmed;
    }

    private function maskPatientName(?string $name): string
    {
        $trimmed = trim((string) $name);
        if ($trimmed === '') {
            return '***';
        }

        $parts = preg_split('/\s+/', $trimmed) ?: [];

        return implode(' ', array_map(function (string $part): string {
            $length = mb_strlen($part);
            if ($length <= 1) {
                return '*';
            }
            if ($length === 2) {
                return mb_substr($part, 0, 1).'*';
            }

            return mb_substr($part, 0, 2).str_repeat('*', min(3, $length - 2));
        }, $parts));
    }

    private function maskMrn(?string $mrn): ?string
    {
        $trimmed = trim((string) $mrn);
        if ($trimmed === '') {
            return null;
        }

        $length = mb_strlen($trimmed);
        if ($length <= 4) {
            return str_repeat('*', $length);
        }

        return str_repeat('*', $length - 4).mb_substr($trimmed, -4);
    }

    private function normalizeQueueStatus(string $status): string
    {
        return match (strtolower(trim($status))) {
            'menunggu', 'waiting' => 'waiting',
            'sedang dipanggil', 'calling' => 'calling',
            'sedang diperiksa', 'examining' => 'examining',
            'selesai', 'completed' => 'completed',
            'dilewati', 'skipped' => 'skipped',
            default => strtolower(trim($status)),
        };
    }

    /**
     * @return array<string, mixed>
     */
    private function formatStaffQueueItem(Reservation $reservation): array
    {
        $statusLabels = [
            'waiting' => 'Menunggu',
            'calling' => 'Sedang Dipanggil',
            'examining' => 'Sedang Diperiksa',
            'skipped' => 'Dilewati',
            'completed' => 'Selesai',
        ];

        return [
            'id' => (int) $reservation->id,
            'schedule_id' => (int) $reservation->schedule_id,
            'queue_number' => $reservation->queue_number,
            'patient_name' => $reservation->patient_name,
            'mrn' => $reservation->mrn ?? '-',
            'booking_code' => '#'.$reservation->booking_code,
            'doctor_name' => $reservation->doctor?->name ?? '-',
            'clinic_id' => (int) $reservation->clinic_id,
            'clinic_name' => $reservation->clinic?->name ?? '-',
            'room' => $reservation->schedule?->room ?? $reservation->doctor?->room ?? $reservation->clinic?->room ?? '-',
            'date' => $reservation->appointment_date?->format('Y-m-d'),
            'status' => $statusLabels[$reservation->queue_status] ?? $reservation->queue_status,
            'called_at' => $reservation->queue_status === 'calling'
                ? $reservation->updated_at?->format('H:i')
                : null,
            'registered_at' => $reservation->created_at?->format('H:i'),
        ];
    }
}
