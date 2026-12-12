<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Models\Clinic;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $period = $request->query('period', '7d');

        if (!in_array($period, ['7d', '30d', 'month'])) {
            return response()->json([
                'message' => 'Periode laporan tidak valid.',
            ], 422);
        }

        $today = Carbon::today();

        if ($period === '7d') {
            $start = $today->copy()->subDays(6);
            $end = $today->copy();
            $label = '7 Hari Terakhir';
        } elseif ($period === '30d') {
            $start = $today->copy()->subDays(29);
            $end = $today->copy();
            $label = '30 Hari Terakhir';
        } else {
            $start = $today->copy()->startOfMonth();
            $end = $today->copy()->endOfMonth();
            $label = 'Bulan ' . $today->translatedFormat('F Y');
        }

        $reservations = Reservation::with('clinic')
            ->whereBetween('appointment_date', [
                $start->toDateString(),
                $end->toDateString(),
            ])
            ->get();

        $total = $reservations->count();

        $completed = $reservations->filter(
            fn ($item) => $item->queue_status === 'completed'
        )->count();

        $canceled = $reservations->filter(
            fn ($item) => in_array($item->queue_status, ['canceled', 'skipped'])
        )->count();

        $active = $total - $completed - $canceled;

        $attendanceRate = $total > 0
            ? round(($completed / $total) * 100, 1)
            : 0;

        $cancellationRate = $total > 0
            ? round(($canceled / $total) * 100, 1)
            : 0;

        // Daily reservation trend
        $dailyTrend = [];

        if ($period === '30d') {
            for ($week = 0; $week < 5; $week++) {
                $weekStart = $start->copy()->addDays($week * 7);
                if ($weekStart->greaterThan($end)) break;

                $weekEnd = $weekStart->copy()->addDays(6);
                if ($weekEnd->greaterThan($end)) {
                    $weekEnd = $end->copy();
                }

                $items = $reservations->filter(
                    fn ($item) => Carbon::parse($item->appointment_date)
                        ->betweenIncluded($weekStart, $weekEnd)
                );

                $dailyTrend[] = [
                    'label' => 'Mg ' . ($week + 1),
                    'reservations' => $items->count(),
                    'attended' => $items->filter(
                        fn ($item) => $item->queue_status === 'completed'
                    )->count(),
                ];
            }
        } else {
            $cursor = $start->copy();

            while ($cursor->lte($end)) {
                $items = $reservations->filter(
                    fn ($item) => Carbon::parse($item->appointment_date)
                        ->isSameDay($cursor)
                );

                $dailyTrend[] = [
                    'label' => $cursor->translatedFormat('d M'),
                    'reservations' => $items->count(),
                    'attended' => $items->filter(
                        fn ($item) => $item->queue_status === 'completed'
                    )->count(),
                ];

                $cursor->addDay();
            }
        }

        // Clinic statistics
        $clinicQueueStats = $reservations
            ->groupBy(fn ($item) => $item->clinic?->name ?? 'Tidak diketahui')
            ->map(function ($items, $clinicName) {
                $totalClinic = $items->count();

                $completedClinic = $items->filter(
                    fn ($item) => $item->queue_status === 'completed'
                )->count();

                $skippedOrCanceled = $items->filter(
                    fn ($item) => in_array($item->queue_status, ['canceled', 'skipped'])
                )->count();

                return [
                    'clinic' => $clinicName,
                    'total' => $totalClinic,
                    'completed' => $completedClinic,
                    'skippedOrCanceled' => $skippedOrCanceled,
                    'avgWait' => '—',
                    'quotaUsage' => 0,
                ];
            })
            ->values();

        $topClinics = $clinicQueueStats
            ->map(function ($item) use ($total) {
                return [
                    'name' => $item['clinic'],
                    'visits' => $item['completed'],
                    'percentage' => $total > 0
                        ? round(($item['completed'] / $total) * 100)
                        : 0,
                ];
            })
            ->sortByDesc('visits')
            ->values();

        return response()->json([
            'label' => $label,

            'summary' => [
                'totalReservations' => $total,
                'completedReservations' => $completed,
                'activeReservations' => $active,
                'canceledReservations' => $canceled,
                'attendanceRate' => $attendanceRate,
                'cancellationRate' => $cancellationRate,
                'avgWaitMinutes' => '—',
            ],

            'dailyTrend' => $dailyTrend,
            'topClinics' => $topClinics,
            'clinicQueueStats' => $clinicQueueStats,
        ]);
    }
}
