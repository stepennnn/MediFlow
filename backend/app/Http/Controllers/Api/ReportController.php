<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Models\Schedule;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $period = (string) $request->query('period', '7d');
        $today = Carbon::today();

        if ($period === '30d') {
            $start = $today->copy()->subDays(29);
            $end = $today->copy();
            $label = '30 Hari Terakhir';
        } elseif ($period === 'month') {
            $start = $today->copy()->startOfMonth();
            $end = $today->copy()->endOfMonth();
            $label = 'Bulan '.$today->copy()->locale('id')->translatedFormat('F Y');
        } else {
            $start = $today->copy()->subDays(6);
            $end = $today->copy();
            $label = '7 Hari Terakhir';
        }

        $reservations = Reservation::with('clinic')
            ->whereBetween('appointment_date', [$start->toDateString(), $end->toDateString()])
            ->get();

        $schedules = Schedule::with('clinic')
            ->whereBetween('date', [$start->toDateString(), $end->toDateString()])
            ->get();

        $isCanceled = static fn (Reservation $item): bool => in_array(strtolower((string) $item->status), ['cancelled', 'canceled'], true)
            || in_array(strtolower((string) $item->queue_status), ['cancelled', 'canceled'], true);

        $isSkipped = static fn (Reservation $item): bool => ! $isCanceled($item)
            && strtolower((string) $item->queue_status) === 'skipped';

        $isCompleted = static fn (Reservation $item): bool => ! $isCanceled($item)
            && ! $isSkipped($item)
            && (strtolower((string) $item->status) === 'completed'
                || strtolower((string) $item->queue_status) === 'completed');

        $total = $reservations->count();
        $canceled = $reservations->filter($isCanceled)->count();
        $skipped = $reservations->filter($isSkipped)->count();
        $completed = $reservations->filter($isCompleted)->count();
        $active = max(0, $total - $completed - $canceled - $skipped);

        $attendanceRate = $total > 0 ? round(($completed / $total) * 100, 1) : 0;
        $cancellationRate = $total > 0 ? round(($canceled / $total) * 100, 1) : 0;

        $dailyTrend = [];
        if (in_array($period, ['30d', 'month'], true)) {
            for ($week = 0; $week < 5; $week++) {
                $weekStart = $start->copy()->addDays($week * 7);
                if ($weekStart->greaterThan($end)) {
                    break;
                }
                $weekEnd = $weekStart->copy()->addDays(6);
                if ($weekEnd->greaterThan($end)) {
                    $weekEnd = $end->copy();
                }
                $items = $reservations->filter(
                    fn (Reservation $item) => Carbon::parse($item->appointment_date)->betweenIncluded($weekStart, $weekEnd)
                );
                $dailyTrend[] = [
                    'label' => 'Mg '.($week + 1),
                    'reservations' => $items->count(),
                    'attended' => $items->filter($isCompleted)->count(),
                ];
            }
        } else {
            $cursor = $start->copy();
            while ($cursor->lte($end)) {
                $items = $reservations->filter(
                    fn (Reservation $item) => Carbon::parse($item->appointment_date)->isSameDay($cursor)
                );
                $dailyTrend[] = [
                    'label' => $cursor->copy()->locale('id')->translatedFormat('d M'),
                    'reservations' => $items->count(),
                    'attended' => $items->filter($isCompleted)->count(),
                ];
                $cursor->addDay();
            }
        }

        $clinicQueueStats = $reservations
            ->groupBy(fn (Reservation $item) => $item->clinic?->name ?? 'Tidak diketahui')
            ->map(function ($items, string $clinicName) use ($schedules, $isCompleted, $isCanceled, $isSkipped) {
                $totalClinic = $items->count();
                $completedClinic = $items->filter($isCompleted)->count();
                $canceledClinic = $items->filter($isCanceled)->count();
                $skippedClinic = $items->filter($isSkipped)->count();

                $clinicSchedules = $schedules->filter(fn (Schedule $s) => $s->clinic?->name === $clinicName);
                $sumQuota = (int) $clinicSchedules->sum('quota');
                $sumFilled = (int) $clinicSchedules->sum('filled');
                $quotaUsage = $sumQuota > 0 ? round(($sumFilled / $sumQuota) * 100, 1) : 0;

                return [
                    'clinic' => $clinicName,
                    'total' => $totalClinic,
                    'completed' => $completedClinic,
                    'canceled' => $canceledClinic,
                    'skipped' => $skippedClinic,
                    'skipped_or_canceled' => $canceledClinic + $skippedClinic,
                    'avg_wait' => '—',
                    'quota_usage' => $quotaUsage,
                ];
            })
            ->values();

        $totalValidVisits = max(0, $total - $canceled);
        $topClinics = $clinicQueueStats
            ->map(function (array $item) use ($totalValidVisits) {
                $validVisits = max(0, $item['total'] - $item['canceled']);

                return [
                    'name' => $item['clinic'],
                    'visits' => $validVisits,
                    'percentage' => $totalValidVisits > 0 ? round(($validVisits / $totalValidVisits) * 100) : 0,
                ];
            })
            ->sortByDesc('visits')
            ->values();

        return $this->successResponse([
            'label' => $label,
            'summary' => [
                'total_reservations' => $total,
                'completed_reservations' => $completed,
                'active_reservations' => $active,
                'canceled_reservations' => $canceled,
                'skipped_reservations' => $skipped,
                'attendance_rate' => $attendanceRate,
                'cancellation_rate' => $cancellationRate,
                'avg_wait_minutes' => '—',
            ],
            'daily_trend' => $dailyTrend,
            'top_clinics' => $topClinics,
            'clinic_queue_stats' => $clinicQueueStats,
        ], 'Laporan klinik berhasil diambil.');
    }
}
