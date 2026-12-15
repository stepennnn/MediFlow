<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Clinic;
use App\Models\Doctor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicController extends Controller
{
    public function clinics(Request $request): JsonResponse
    {
        $query = Clinic::query()
            ->withCount(['doctors', 'schedules'])
            ->where('status', 'Aktif');

        if ($request->filled('search')) {
            $search = trim((string) $request->query('search'));
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('clinic_code', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%");
            });
        }

        $clinics = $query->orderBy('name')->get()->map(fn (Clinic $clinic) => [
            'id' => (int) $clinic->id,
            'clinic_code' => $clinic->clinic_code,
            'name' => $clinic->name,
            'short_description' => $clinic->short_description,
            'room' => $clinic->room,
            'fee' => (int) $clinic->fee,
            'daily_quota' => (int) $clinic->daily_quota,
            'status' => $clinic->status,
            'doctors_count' => (int) $clinic->doctors_count,
            'schedules_count' => (int) $clinic->schedules_count,
        ]);

        return $this->successResponse(
            $clinics->values(),
            'Daftar poliklinik berhasil diambil.',
            200,
            ['total' => $clinics->count()]
        );
    }

    public function doctors(Request $request): JsonResponse
    {
        $query = Doctor::query()
            ->with([
                'clinic',
                'schedules' => fn ($scheduleQuery) => $scheduleQuery
                    ->whereDate('date', '>=', today())
                    ->whereNotIn('status', ['Tutup', 'Libur', 'Selesai'])
                    ->orderBy('date')
                    ->orderBy('start_time'),
            ])
            ->where('status', 'Aktif');

        if ($request->filled('clinic_id')) {
            $query->where('clinic_id', (int) $request->query('clinic_id'));
        }

        if ($request->filled('search')) {
            $search = trim((string) $request->query('search'));
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('specialty', 'like', "%{$search}%");
            });
        }

        $doctors = $query->orderBy('name')->get()->map(function (Doctor $doctor) {
            $derivedSessions = $doctor->schedules->map(fn ($schedule) => [
                'schedule_id' => (int) $schedule->id,
                'date' => $schedule->date?->format('Y-m-d'),
                'label' => $schedule->session_name,
                'hours' => substr((string) $schedule->start_time, 0, 5)
                    .' - '.substr((string) $schedule->end_time, 0, 5).' WIB',
                'room' => $schedule->room ?? $doctor->room,
                'quota' => (int) $schedule->quota,
                'filled' => (int) $schedule->filled,
                'remaining' => $schedule->remainingQuota(),
                'status' => $schedule->status,
            ])->values();

            $totalRemaining = $derivedSessions->sum('remaining');

            return [
                'id' => (int) $doctor->id,
                'doctor_code' => $doctor->doctor_code,
                'clinic_id' => (int) $doctor->clinic_id,
                'clinic_name' => $doctor->clinic?->name ?? '-',
                'name' => $doctor->name,
                'specialty' => $doctor->specialty,
                'room' => $doctor->room,
                'phone' => $doctor->phone,
                'description' => $doctor->description,
                'status' => $doctor->status,
                'schedule_days' => $doctor->schedule_days,
                'schedule_hours' => $doctor->schedule_hours,
                'fee' => (int) $doctor->fee,
                'experience' => $doctor->experience,
                'sip_number' => $doctor->sip_number,
                'available_quota' => $totalRemaining,
                'sessions' => $derivedSessions,
            ];
        });

        return $this->successResponse(
            $doctors->values(),
            'Daftar dokter tersedia berhasil diambil.',
            200,
            ['total' => $doctors->count()]
        );
    }
}
