<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Carbon\Carbon;

class ScheduleController extends Controller
{
    public function index()
    {
        $schedules = Schedule::with(['doctor', 'clinic'])
            ->latest()
            ->get();

        return response()->json(
            $schedules->map(fn ($schedule) => $this->formatSchedule($schedule))
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'doctorId' => 'required|exists:doctors,id',
            'serviceId' => 'required|exists:clinics,id',
            'date' => 'required|date',
            'sessionName' => 'required|string|max:255',
            'startTime' => 'required|date_format:H:i',
            'endTime' => 'required|date_format:H:i|after:startTime',
            'room' => 'nullable|string|max:255',
            'quota' => 'required|integer|min:1',
            'filled' => 'nullable|integer|min:0',
            'status' => ['nullable', 'string', Rule::in([
                'Tersedia', 'Hampir Penuh', 'Penuh',
            ])],
        ]);

        $schedule = Schedule::create([
            'doctor_id' => $validated['doctorId'],
            'clinic_id' => $validated['serviceId'],
            'date' => $validated['date'],
            'session_name' => $validated['sessionName'],
            'start_time' => $validated['startTime'],
            'end_time' => $validated['endTime'],
            'room' => $validated['room'] ?? null,
            'quota' => $validated['quota'],
            'filled' => $validated['filled'] ?? 0,
            'status' => $validated['status'] ?? 'Tersedia',
        ]);

        return response()->json(
            $this->formatSchedule($schedule->load(['doctor', 'clinic'])),
            201
        );
    }

    public function update(Request $request, $id)
    {
        $schedule = Schedule::findOrFail($id);

        $validated = $request->validate([
            'doctorId' => 'sometimes|required|exists:doctors,id',
            'serviceId' => 'sometimes|required|exists:clinics,id',
            'date' => 'sometimes|required|date',
            'sessionName' => 'sometimes|required|string|max:255',
            'startTime' => 'sometimes|required|date_format:H:i',
            'endTime' => 'sometimes|required|date_format:H:i',
            'room' => 'nullable|string|max:255',
            'quota' => 'sometimes|required|integer|min:1',
            'filled' => 'sometimes|nullable|integer|min:0',
            'status' => ['sometimes', 'nullable', 'string', Rule::in([
                'Tersedia', 'Hampir Penuh', 'Penuh',
            ])],
        ]);

        $mapping = [
            'doctorId' => 'doctor_id',
            'serviceId' => 'clinic_id',
            'sessionName' => 'session_name',
            'startTime' => 'start_time',
            'endTime' => 'end_time',
        ];

        foreach ($mapping as $frontend => $database) {
            if (array_key_exists($frontend, $validated)) {
                $validated[$database] = $validated[$frontend];
                unset($validated[$frontend]);
            }
        }

        $schedule->update($validated);

        return response()->json(
            $this->formatSchedule($schedule->fresh(['doctor', 'clinic']))
        );
    }

    public function destroy($id)
    {
        $schedule = Schedule::findOrFail($id);
        $schedule->delete();

        return response()->json([
            'message' => 'Jadwal praktik berhasil dihapus.',
        ]);
    }

    private function formatSchedule(Schedule $schedule)
    {
        return [
            'id' => $schedule->id,
            'doctorId' => (string) $schedule->doctor_id,
            'doctorName' => $schedule->doctor?->name ?? '-',
            'serviceId' => (string) $schedule->clinic_id,
            'clinicName' => $schedule->clinic?->name ?? '-',
            'date' => $schedule->date->format('Y-m-d'),
            'dayName' => Carbon::parse($schedule->date)
                ->locale('id')
                ->translatedFormat('l'),
            'sessionName' => $schedule->session_name,
            'startTime' => substr($schedule->start_time, 0, 5),
            'endTime' => substr($schedule->end_time, 0, 5),
            'room' => $schedule->room ?? '-',
            'quota' => $schedule->quota,
            'filled' => $schedule->filled,
            'status' => $schedule->status,
        ];
    }
}
