<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Doctor;
use App\Models\Clinic;
use App\Models\Reservation;
use Illuminate\Http\Request;

class StaffDashboardController extends Controller
{
    public function index()
    {
        $today = today();

        $todayReservations = Reservation::with(['clinic', 'doctor'])
            ->whereDate('appointment_date', $today)
            ->get();

        $totalPatients = User::where('role', 'pasien')->count();
        $totalDoctors = Doctor::count();
        $totalClinics = Clinic::count();

        $waiting = $todayReservations
            ->where('queue_status', 'waiting')
            ->sortBy('queue_number');

        $calling = $todayReservations
            ->firstWhere('queue_status', 'calling');

        $next = $waiting->first();

        $recentReservations = Reservation::with('clinic')
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn ($reservation) => [
                'id' => $reservation->id,
                'bookingCode' => $reservation->booking_code,
                'patientName' => $reservation->patient_name,
                'clinicName' => $reservation->clinic?->name ?? '-',
                'status' => $reservation->status,
            ])
            ->values();

        $weeklyVisits = collect(range(6, 0))->map(function ($daysAgo) {
            $date = today()->subDays($daysAgo);

            $reservations = Reservation::whereDate(
                'appointment_date',
                $date
            )->get();

            $days = [
                1 => 'Sen',
                2 => 'Sel',
                3 => 'Rab',
                4 => 'Kam',
                5 => 'Jum',
                6 => 'Sab',
                7 => 'Min',
            ];

            return [
                'date' => $date->toDateString(),
                'day' => $days[$date->dayOfWeekIso],
                'visits' => $reservations->count(),
                'completed' => $reservations
                    ->where('queue_status', 'completed')
                    ->count(),
            ];
        });

        return response()->json([
            'metrics' => [
                'totalPatients' => $totalPatients,
                'activePatients' => $totalPatients,
                'activeDoctors' => $totalDoctors,
                'totalDoctors' => $totalDoctors,
                'todayReservations' => $todayReservations->count(),
                'waitingQueue' => $waiting->count(),
                'activeClinicsCount' => $totalClinics,
                'totalClinicsCount' => $totalClinics,
            ],

            'todaySchedules' => [],

            'weeklyVisits' => $weeklyVisits,

            'queueSummary' => [
                'calling' => $calling ? [
                    'queueNumber' => $calling->queue_number,
                    'clinicName' => $calling->clinic?->name ?? '-',
                    'room' => $calling->doctor?->room ?? '-',
                ] : null,

                'next' => $next ? [
                    'queueNumber' => $next->queue_number,
                    'clinicName' => $next->clinic?->name ?? '-',
                    'patientName' => $next->patient_name,
                ] : null,

                'completedCount' => $todayReservations
                    ->where('queue_status', 'completed')
                    ->count(),

                'waitingCount' => $waiting->count(),
            ],

            'recentReservations' => $recentReservations,
        ]);
    }
}
