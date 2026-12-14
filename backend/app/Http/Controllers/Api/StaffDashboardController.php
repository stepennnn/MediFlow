<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ScheduleResource;
use App\Models\Clinic;
use App\Models\Doctor;
use App\Models\Reservation;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class StaffDashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $today = today();

        $todayReservations = Reservation::with(['clinic', 'doctor', 'schedule'])
            ->whereDate('appointment_date', $today)
            ->get();

        $todaySchedules = Schedule::with(['doctor', 'clinic'])
            ->whereDate('date', $today)
            ->orderBy('start_time')
            ->get();

        $totalPatients = User::where('role', 'pasien')->count();
        $activePatients = User::where('role', 'pasien')->where('status', 'Aktif')->count();
        $totalDoctors = Doctor::count();
        $activeDoctors = Doctor::where('status', 'Aktif')->count();
        $totalClinics = Clinic::count();
        $activeClinics = Clinic::where('status', 'Aktif')->count();

        $isCanceled = static fn (Reservation $reservation): bool => in_array(strtolower((string) $reservation->status), ['cancelled', 'canceled'], true)
            || in_array(strtolower((string) $reservation->queue_status), ['cancelled', 'canceled'], true);

        $isCompleted = static fn (Reservation $reservation): bool => ! $isCanceled($reservation)
            && (strtolower((string) $reservation->status) === 'completed'
                || strtolower((string) $reservation->queue_status) === 'completed');

        $activeTodayReservations = $todayReservations->reject($isCanceled);

        $waiting = $activeTodayReservations
            ->where('queue_status', 'waiting')
            ->sortBy('queue_number');

        $calling = $activeTodayReservations->firstWhere('queue_status', 'calling');
        $next = $waiting->first();

        $recentReservations = Reservation::with('clinic')
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn (Reservation $reservation) => [
                'id' => (int) $reservation->id,
                'booking_code' => $reservation->booking_code,
                'patient_name' => $reservation->patient_name,
                'clinic_name' => $reservation->clinic?->name ?? '-',
                'appointment_date' => $reservation->appointment_date?->format('Y-m-d'),
                'status' => $reservation->status,
            ])
            ->values();

        $weekStart = $today->copy()->subDays(6);
        $weeklyReservationsByDate = Reservation::query()
            ->whereBetween('appointment_date', [$weekStart->toDateString(), $today->toDateString()])
            ->get()
            ->groupBy(fn (Reservation $reservation) => $reservation->appointment_date?->format('Y-m-d'));

        $dayLabels = [1 => 'Sen', 2 => 'Sel', 3 => 'Rab', 4 => 'Kam', 5 => 'Jum', 6 => 'Sab', 7 => 'Min'];
        $weeklyVisits = collect(range(6, 0))->map(function (int $daysAgo) use ($today, $dayLabels, $weeklyReservationsByDate, $isCanceled, $isCompleted) {
            $date = $today->copy()->subDays($daysAgo);
            $dateString = $date->toDateString();
            $dayReservations = $weeklyReservationsByDate->get($dateString, collect());

            return [
                'date' => $dateString,
                'day' => $dayLabels[$date->dayOfWeekIso],
                'visits' => $dayReservations->reject($isCanceled)->count(),
                'completed' => $dayReservations->filter($isCompleted)->count(),
            ];
        })->values();

        return $this->successResponse([
            'metrics' => [
                'total_patients' => $totalPatients,
                'active_patients' => $activePatients,
                'active_doctors' => $activeDoctors,
                'total_doctors' => $totalDoctors,
                'today_reservations' => $activeTodayReservations->count(),
                'waiting_queue' => $waiting->count(),
                'active_clinics_count' => $activeClinics,
                'total_clinics_count' => $totalClinics,
            ],
            'today_schedules' => ScheduleResource::collection($todaySchedules)->resolve(),
            'weekly_visits' => $weeklyVisits,
            'queue_summary' => [
                'calling' => $calling ? [
                    'queue_number' => $calling->queue_number,
                    'clinic_name' => $calling->clinic?->name ?? '-',
                    'room' => $calling->schedule?->room ?? $calling->doctor?->room ?? '-',
                ] : null,
                'next' => $next ? [
                    'queue_number' => $next->queue_number,
                    'clinic_name' => $next->clinic?->name ?? '-',
                    'patient_name' => $next->patient_name,
                ] : null,
                'completed_count' => $todayReservations->filter($isCompleted)->count(),
                'waiting_count' => $waiting->count(),
            ],
            'recent_reservations' => $recentReservations,
        ], 'Ringkasan dashboard petugas berhasil diambil.');
    }
}
