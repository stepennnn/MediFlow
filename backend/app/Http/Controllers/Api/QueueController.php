<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Reservation;
use App\Models\Clinic;
use App\Models\Doctor;

class QueueController extends Controller
{


public function staffIndex(Request $request)
{
    $query = Reservation::with(['clinic', 'doctor'])
        ->whereDate('appointment_date', today());

    if ($request->filled('serviceId') && $request->serviceId !== 'ALL') {
        $query->whereHas('clinic', function ($clinicQuery) use ($request) {
            $clinicQuery->where('id', $request->serviceId);
        });
    }

    $reservations = $query
        ->orderBy('queue_number')
        ->get();

    $statusLabels = [
        'waiting' => 'Menunggu',
        'calling' => 'Sedang Dipanggil',
        'examining' => 'Sedang Diperiksa',
        'skipped' => 'Dilewati',
        'completed' => 'Selesai',
    ];

    $queue = $reservations->map(function ($reservation) use ($statusLabels) {
        return [
            'id' => $reservation->id,
            'queueNumber' => $reservation->queue_number,
            'patientName' => $reservation->patient_name,
            'mrn' => $reservation->mrn ?? '-',
            'bookingCode' => '#' . $reservation->booking_code,
            'doctorName' => $reservation->doctor?->name ?? '-',
            'clinicName' => $reservation->clinic?->name ?? '-',
            'room' => $reservation->doctor?->room ?? $reservation->clinic?->room ?? '-',
            'status' => $statusLabels[$reservation->queue_status] ?? $reservation->queue_status,
            'calledAt' => $reservation->queue_status === 'calling'
                ? $reservation->updated_at?->format('H:i')
                : null,
            'registeredAt' => $reservation->created_at?->format('H:i'),
            'serviceId' => $reservation->clinic?->id,
        ];
    });

    return response()->json($queue);
}


    public function panels()
{
    $clinics = Clinic::with('doctors')->get();

    $panels = $clinics->map(function ($clinic, $index) {
        $reservations = Reservation::with('doctor')
            ->where('clinic_id', $clinic->id)
            ->whereDate('appointment_date', today())
            ->whereIn('queue_status', ['waiting', 'calling'])
            ->orderBy('queue_number')
            ->get();

        $current = $reservations
            ->where('queue_status', 'calling')
            ->sortBy('queue_number')
            ->first();

        $next = $reservations
            ->where('queue_status', 'waiting')
            ->sortBy('queue_number')
            ->first();

        $doctor = $current?->doctor
            ?? $next?->doctor
            ?? $clinic->doctors->first();

        return [
            'id' => 'PANEL-' . ($index + 1),
            'clinicId' => $clinic->clinic_code,
            'clinicName' => $clinic->name,
            'currentNumber' => $current?->queue_number,
            'nextNumber' => $next?->queue_number,
            'room' => $doctor?->room ?? $clinic->room,
            'remaining' => $reservations
                ->where('queue_status', 'waiting')
                ->count(),
            'doctorName' => $doctor?->name,
        ];
    });

    return response()->json($panels->values());
}

    public function lookup(Request $request)
{
    $validated = $request->validate([
        'code' => 'required|string',
    ]);

    $code = ltrim($validated['code'], '#');

    $reservation = Reservation::with(['clinic', 'doctor'])
        ->where('booking_code', $code)
        ->firstOrFail();

    $queue = Reservation::where('doctor_id', $reservation->doctor_id)
        ->whereDate('appointment_date', $reservation->appointment_date)
        ->where('time_slot', $reservation->time_slot)
        ->whereIn('queue_status', ['waiting', 'calling'])
        ->orderBy('queue_number')
        ->get();

    $currentCalling = $queue
        ->where('queue_status', 'calling')
        ->sortBy('queue_number')
        ->first()?->queue_number;

    $nextQueue = $queue
        ->where('queue_status', 'waiting')
        ->sortBy('queue_number')
        ->first()?->queue_number;

    $aheadCount = $queue
        ->where('queue_status', 'waiting')
        ->where('queue_number', '<', $reservation->queue_number)
        ->count();

    $reservationStatus = [
        'confirmed' => 'Dikonfirmasi',
        'completed' => 'Selesai',
        'cancelled' => 'Dibatalkan',
    ];

    $queueStatus = [
        'waiting' => 'Menunggu Dipanggil',
        'calling' => 'Sedang Dipanggil',
        'completed' => 'Selesai Dilayani',
        'cancelled' => 'Dibatalkan',
    ];

    return response()->json([
        'bookingCode' => '#' . $reservation->booking_code,
        'queueNumber' => $reservation->queue_number,
        'patientName' => $reservation->patient_name,
        'mrn' => $reservation->mrn,
        'clinicId' => $reservation->clinic->clinic_code,
        'clinicName' => $reservation->clinic->name,
        'doctorName' => $reservation->doctor->name,
        'room' => $reservation->doctor->room,
        'reservationStatus' => $reservationStatus[$reservation->status] ?? $reservation->status,
        'queueStatus' => $queueStatus[$reservation->queue_status] ?? $reservation->queue_status,
        'date' => $reservation->appointment_date->format('Y-m-d'),
        'sessionLabel' => $reservation->session_label,
        'timeSlot' => $reservation->time_slot,
        'currentCalling' => $currentCalling,
        'nextQueue' => $nextQueue,
        'aheadCount' => $aheadCount,
        'fee' => $reservation->fee,
        'priorityLabel' => 'Prioritas Terjadwal',
    ]);
}
}
