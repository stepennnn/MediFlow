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
        $query = Schedule::query()->with(['doctor', 'service']);

        if ($request->filled('search')) {
            $search = trim((string) $request->query('search'));
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->whereHas('doctor', function ($doctorQuery) use ($search): void {
                        $doctorQuery
                            ->where('name', 'like', "%{$search}%")
                            ->orWhere('specialization', 'like', "%{$search}%");
                    })
                    ->orWhereHas('service', function ($serviceQuery) use ($search): void {
                        $serviceQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('doctor_id')) {
            $query->where('doctor_id', (int) $request->query('doctor_id'));
        }

        if ($request->filled('service_id')) {
            $query->where('service_id', (int) $request->query('service_id'));
        }

        if ($request->filled('practice_date')) {
            $query->whereDate('practice_date', (string) $request->query('practice_date'));
        }

        if ($request->has('is_active') && $request->query('is_active') !== '') {
            $isActive = filter_var($request->query('is_active'), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
            if ($isActive !== null) {
                $query->where('is_active', $isActive);
            }
        }

        $schedules = $query
            ->orderBy('practice_date')
            ->orderBy('start_time')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar jadwal praktik berhasil diambil.',
            'data' => ScheduleResource::collection($schedules)->resolve(),
            'meta' => [
                'total' => $schedules->count(),
            ],
        ]);
    }

    public function show(Schedule $schedule): JsonResponse
    {
        $schedule->load(['doctor', 'service']);

        return response()->json([
            'success' => true,
            'message' => 'Detail jadwal praktik berhasil diambil.',
            'data' => (new ScheduleResource($schedule))->resolve(),
        ]);
    }

    public function store(StoreScheduleRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['is_active'] = $data['is_active'] ?? true;

        try {
            $schedule = Schedule::create($data);
        } catch (UniqueConstraintViolationException) {
            return response()->json([
                'message' => 'Jadwal dokter pada tanggal dan rentang jam tersebut sudah terdaftar.',
                'errors' => [
                    'start_time' => ['Jadwal dokter pada tanggal dan rentang jam tersebut sudah terdaftar.'],
                ],
            ], 422);
        }

        $schedule->load(['doctor', 'service']);

        return response()->json([
            'success' => true,
            'message' => 'Jadwal praktik berhasil ditambahkan.',
            'data' => (new ScheduleResource($schedule))->resolve(),
        ], 201);
    }

    public function update(UpdateScheduleRequest $request, Schedule $schedule): JsonResponse
    {
        try {
            $schedule->update($request->validated());
        } catch (UniqueConstraintViolationException) {
            return response()->json([
                'message' => 'Jadwal dokter pada tanggal dan rentang jam tersebut sudah terdaftar.',
                'errors' => [
                    'start_time' => ['Jadwal dokter pada tanggal dan rentang jam tersebut sudah terdaftar.'],
                ],
            ], 422);
        }

        $schedule->refresh()->load(['doctor', 'service']);

        return response()->json([
            'success' => true,
            'message' => 'Jadwal praktik berhasil diperbarui.',
            'data' => (new ScheduleResource($schedule))->resolve(),
        ]);
    }

    public function destroy(Schedule $schedule): JsonResponse
    {
        try {
            $schedule->delete();
        } catch (QueryException $exception) {
            if ((string) $exception->getCode() === '23000') {
                return response()->json([
                    'success' => false,
                    'message' => 'Jadwal praktik tidak dapat dihapus karena masih digunakan pada reservasi atau antrean.',
                ], 409);
            }

            throw $exception;
        }

        return response()->json([
            'success' => true,
            'message' => 'Jadwal praktik berhasil dihapus.',
            'data' => null,
        ]);
    }
}
