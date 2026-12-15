<?php

namespace App\Http\Controllers\Api\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\StoreScheduleRequest;
use App\Http\Requests\Staff\UpdateScheduleRequest;
use App\Http\Resources\ScheduleResource;
use App\Models\Schedule;
use Illuminate\Database\QueryException;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ScheduleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Schedule::query()->with(['doctor', 'clinic']);

        if ($request->filled('search')) {
            $search = trim((string) $request->query('search'));
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('room', 'like', "%{$search}%")
                    ->orWhere('session_name', 'like', "%{$search}%")
                    ->orWhereHas('doctor', function ($doctorQuery) use ($search): void {
                        $doctorQuery
                            ->where('name', 'like', "%{$search}%")
                            ->orWhere('specialty', 'like', "%{$search}%");
                    })
                    ->orWhereHas('clinic', function ($clinicQuery) use ($search): void {
                        $clinicQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('doctor_id') && $request->query('doctor_id') !== 'ALL') {
            $query->where('doctor_id', (int) $request->query('doctor_id'));
        }

        $clinicFilter = $request->query('clinic_id', $request->query('service_id'));
        if ($clinicFilter !== null && $clinicFilter !== '' && $clinicFilter !== 'ALL') {
            $query->where('clinic_id', (int) $clinicFilter);
        }

        if ($request->filled('date')) {
            $query->whereDate('date', (string) $request->query('date'));
        }

        if ($request->filled('status') && $request->query('status') !== 'ALL') {
            $query->where('status', (string) $request->query('status'));
        }

        $schedules = $query
            ->orderBy('date')
            ->orderBy('start_time')
            ->get();

        return $this->successResponse(
            ScheduleResource::collection($schedules)->resolve(),
            'Daftar jadwal praktik berhasil diambil.',
            200,
            ['total' => $schedules->count()]
        );
    }

    public function show(Schedule $schedule): JsonResponse
    {
        $schedule->load(['doctor', 'clinic']);

        return $this->successResponse(
            (new ScheduleResource($schedule))->resolve(),
            'Detail jadwal praktik berhasil diambil.'
        );
    }

    public function store(StoreScheduleRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['filled'] = $data['filled'] ?? 0;
        $data['status'] = $data['status'] ?? ($data['filled'] >= $data['quota'] ? 'Penuh' : 'Tersedia');

        try {
            $schedule = Schedule::create($data);
        } catch (UniqueConstraintViolationException) {
            return $this->errorResponse(
                'Jadwal dokter pada tanggal dan rentang jam tersebut sudah terdaftar.',
                422,
                ['start_time' => ['Jadwal dokter pada tanggal dan rentang jam tersebut sudah terdaftar.']]
            );
        }

        $schedule->load(['doctor', 'clinic']);

        return $this->successResponse(
            (new ScheduleResource($schedule))->resolve(),
            'Jadwal praktik berhasil ditambahkan.',
            201
        );
    }

    public function update(UpdateScheduleRequest $request, Schedule $schedule): JsonResponse
    {
        $validated = $request->validated();

        if ($schedule->reservations()->exists()) {
            $changingDoctor = array_key_exists('doctor_id', $validated)
                && (int) $validated['doctor_id'] !== (int) $schedule->doctor_id;
            $changingClinic = array_key_exists('clinic_id', $validated)
                && (int) $validated['clinic_id'] !== (int) $schedule->clinic_id;

            if ($changingDoctor || $changingClinic) {
                return $this->errorResponse(
                    'Jadwal yang sudah memiliki reservasi tidak dapat diubah dokter atau polikliniknya.',
                    409
                );
            }
        }

        try {
            $schedule->update($validated);
        } catch (UniqueConstraintViolationException) {
            return $this->errorResponse(
                'Jadwal dokter pada tanggal dan rentang jam tersebut sudah terdaftar.',
                422,
                ['start_time' => ['Jadwal dokter pada tanggal dan rentang jam tersebut sudah terdaftar.']]
            );
        }

        $schedule->refresh()->load(['doctor', 'clinic']);

        return $this->successResponse(
            (new ScheduleResource($schedule))->resolve(),
            'Jadwal praktik berhasil diperbarui.'
        );
    }

    public function destroy(Schedule $schedule): JsonResponse
    {
        if ($schedule->reservations()->exists()) {
            return $this->errorResponse(
                'Jadwal praktik tidak dapat dihapus karena masih memiliki data reservasi.',
                409
            );
        }

        try {
            $schedule->delete();
        } catch (QueryException $exception) {
            if ((string) $exception->getCode() === '23000') {
                return $this->errorResponse(
                    'Jadwal praktik tidak dapat dihapus karena masih digunakan pada reservasi.',
                    409
                );
            }

            throw $exception;
        }

        return $this->successResponse(null, 'Jadwal praktik berhasil dihapus.');
    }
}
