<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Reservation;
use App\Models\Doctor;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ReservationController extends Controller
{

    public function staffIndex()
{
    $reservations = Reservation::with(['clinic', 'doctor', 'user'])
        ->latest()
        ->get();

    return response()->json(
        $reservations->map(function ($reservation) {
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
            ];

            return [
                'id' => $reservation->id,
                'bookingCode' => $reservation->booking_code,
                'queueNumber' => $reservation->queue_number,
                'patientName' => $reservation->patient_name
                    ?? $reservation->user?->name
                    ?? '-',
                'mrn' => $reservation->mrn ?? '',
                'doctorName' => $reservation->doctor?->name ?? '-',
                'clinicName' => $reservation->clinic?->name ?? '-',
                'room' => $reservation->clinic?->room ?? '-',
                'date' => $reservation->appointment_date?->format('Y-m-d'),
                'sessionName' => $reservation->session_label ?? 'Sesi Pagi',
                'timeSlot' => $reservation->time_slot ?? '-',
                'status' => $statusMap[strtolower($reservation->status)]
                    ?? $reservation->status,
                'queueStatus' => $queueStatusMap[strtolower($reservation->queue_status)]
                    ?? $reservation->queue_status,
                'fee' => $reservation->fee,
            ];
        })
    );
}

    public function index(Request $request)
{
    $reservations = Reservation::with(['clinic', 'doctor'])
        ->where('user_id', $request->user()->id)
        ->latest()
        ->get()
        ->map(function ($reservation) {
            return [
                'id' => 'PRV-' . $reservation->id,
                'bookingCode' => '#' . $reservation->booking_code,
                'queueNumber' => $reservation->queue_number,
                'patientName' => $reservation->patient_name,
                'mrn' => $reservation->mrn,
                'clinicId' => $reservation->clinic->clinic_code,
                'clinicName' => $reservation->clinic->name,
                'doctorId' => $reservation->doctor->doctor_code,
                'doctorName' => $reservation->doctor->name,
                'room' => $reservation->doctor->room,
                'date' => $reservation->appointment_date->format('Y-m-d'),
                'sessionLabel' => $reservation->session_label,
                'timeSlot' => $reservation->time_slot,
                'status' => $reservation->status,
                'queueStatus' => $reservation->queue_status,
                'fee' => $reservation->fee,
                'priorityLabel' => 'Prioritas Terjadwal',
            ];
        });

    return response()->json($reservations);
}

    public function show(Request $request, string $code)
{
    $code = ltrim($code, '#');

    $reservation = Reservation::with(['clinic', 'doctor'])
        ->where('booking_code', $code)
        ->where('user_id', $request->user()->id)
        ->firstOrFail();

    return response()->json([
        'id' => 'PRV-' . $reservation->id,
        'bookingCode' => '#' . $reservation->booking_code,
        'queueNumber' => $reservation->queue_number,
        'patientName' => $reservation->patient_name,
        'mrn' => $reservation->mrn,
        'clinicId' => $reservation->clinic->clinic_code,
        'clinicName' => $reservation->clinic->name,
        'doctorId' => $reservation->doctor->doctor_code,
        'doctorName' => $reservation->doctor->name,
        'room' => $reservation->doctor->room,
        'date' => $reservation->appointment_date->format('Y-m-d'),
        'sessionLabel' => $reservation->session_label,
        'timeSlot' => $reservation->time_slot,
        'status' => $reservation->status,
        'queueStatus' => $reservation->queue_status,
        'fee' => $reservation->fee,
        'priorityLabel' => 'Prioritas Terjadwal',
    ]);
}

    public function store(Request $request)
{
    $validated = $request->validate([
        'clinicId' => 'required|exists:clinics,clinic_code',
        'doctorId' => 'required|exists:doctors,doctor_code',
        'date' => 'required|date|after_or_equal:today',
        'sessionLabel' => 'required|string',
        'timeSlot' => 'required|string',
        'patientName' => 'nullable|string',
        'mrn' => 'nullable|string',
    ]);

    return DB::transaction(function () use ($request, $validated) {
        $doctor = Doctor::where('doctor_code', $validated['doctorId'])
            ->lockForUpdate()
            ->firstOrFail();

        $dayNames = [
    1 => 'Senin',
    2 => 'Selasa',
    3 => 'Rabu',
    4 => 'Kamis',
    5 => 'Jumat',
    6 => 'Sabtu',
    7 => 'Minggu',
];

$appointmentDay = \Carbon\Carbon::parse($validated['date'])->dayOfWeekIso;
$scheduleDays = trim($doctor->schedule_days);

if ($scheduleDays === 'Setiap Hari') {
    $allowedDays = range(1, 7);
} else {
    $allowedDays = [];

    if (str_contains($scheduleDays, '-')) {
        [$startDay, $endDay] = array_map('trim', explode('-', $scheduleDays));

        $start = array_search($startDay, $dayNames);
        $end = array_search($endDay, $dayNames);

        if ($start !== false && $end !== false) {
            $allowedDays = range($start, $end);
        }
    } else {
        $days = array_map('trim', explode(',', $scheduleDays));

        foreach ($days as $day) {
            $number = array_search($day, $dayNames);

            if ($number !== false) {
                $allowedDays[] = $number;
            }
        }
    }
}

if (!in_array($appointmentDay, $allowedDays)) {
    return response()->json([
        'message' => 'Dokter tidak tersedia pada hari yang dipilih.',
    ], 422);
}

        $duplicate = Reservation::where('user_id', $request->user()->id)
    ->where('doctor_id', $doctor->id)
    ->whereDate('appointment_date', $validated['date'])
    ->where('time_slot', $validated['timeSlot'])
    ->where('status', '!=', 'cancelled')
    ->exists();

if ($duplicate) {
    return response()->json([
        'message' => 'Anda sudah memiliki reservasi untuk jadwal ini.',
    ], 422);
}

        $sessions = $doctor->sessions ?? [];

        $sessionIndex = collect($sessions)->search(function ($session) use ($validated) {
            return $session['label'] === $validated['sessionLabel']
                && $session['hours'] === $validated['timeSlot'];
        });

        if ($sessionIndex === false || $sessions[$sessionIndex]['remaining'] <= 0) {
            return response()->json([
                'message' => 'Kuota sesi sudah habis atau tidak tersedia.',
            ], 422);
        }

        if ($doctor->remaining_quota <= 0) {
            return response()->json([
                'message' => 'Kuota dokter sudah habis.',
            ], 422);
        }

        $clinic = $doctor->clinic;

$lastReservation = Reservation::where('clinic_id', $doctor->clinic_id)
    ->whereDate('appointment_date', $validated['date'])
    ->where('time_slot', $validated['timeSlot'])
    ->orderByDesc('id')
    ->first();

$lastQueueNumber = $lastReservation
    ? (int) substr($lastReservation->queue_number, 2)
    : 0;

$queuePrefix = [
    'POLI-UMUM' => 'U',
    'POLI-GIGI' => 'C',
    'POLI-ANAK' => 'B',
    'POLI-PD' => 'A',
    'POLI-JANTUNG' => 'J',
    'POLI-KANDUNGAN' => 'K',
];

$queueNumber = ($queuePrefix[$clinic->clinic_code] ?? 'X')
    . '-' . str_pad($lastQueueNumber + 1, 3, '0', STR_PAD_LEFT);

        $sessions[$sessionIndex]['remaining']--;

        $doctor->sessions = $sessions;
        $doctor->remaining_quota--;
        $doctor->save();

        $reservation = Reservation::create([
            'user_id' => $request->user()->id,
            'clinic_id' => $doctor->clinic_id,
            'doctor_id' => $doctor->id,
            'booking_code' => 'MF-' . Str::upper(Str::random(8)),
            'queue_number' => $queueNumber,
            'appointment_date' => $validated['date'],
            'session_label' => $validated['sessionLabel'],
            'time_slot' => $validated['timeSlot'],
            'status' => 'confirmed',
            'queue_status' => 'waiting',
            'fee' => $doctor->fee,
            'patient_name' => $validated['patientName'] ?? $request->user()->name,
            'mrn' => $validated['mrn'] ?? null,
        ]);

        return response()->json([
    'id' => 'PRV-' . $reservation->id,
    'bookingCode' => '#' . $reservation->booking_code,
    'queueNumber' => $reservation->queue_number,
    'patientName' => $reservation->patient_name,
    'mrn' => $reservation->mrn,
    'clinicId' => $clinic->clinic_code,
    'clinicName' => $clinic->name,
    'doctorId' => $doctor->doctor_code,
    'doctorName' => $doctor->name,
    'room' => $doctor->room,
    'date' => $reservation->appointment_date->format('Y-m-d'),
    'sessionLabel' => $reservation->session_label,
    'timeSlot' => $reservation->time_slot,
    'status' => 'Dikonfirmasi',
    'queueStatus' => 'Menunggu Dipanggil',
    'fee' => $reservation->fee,
    'priorityLabel' => 'Prioritas Terjadwal',
], 201);
    });
}
}
