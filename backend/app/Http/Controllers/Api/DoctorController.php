<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DoctorController extends Controller
{
    private function formatDoctor($doctor)
    {
        return [
            'id' => $doctor->id,
            'doctorCode' => $doctor->doctor_code,
            'name' => $doctor->name,
            'specialty' => $doctor->specialty,
            'serviceId' => $doctor->clinic_id,
            'clinicName' => $doctor->clinic?->name ?? '-',
            'room' => $doctor->room ?? '-',
            'sipNumber' => $doctor->sip_number ?? '',
            'status' => 'Aktif',
            'practiceDays' => $doctor->schedule_days
                ? explode(',', $doctor->schedule_days)
                : [],
            'practiceHours' => $doctor->schedule_hours ?? '08:00 - 14:00',
            'photoUrl' => '',
            'phone' => '-',
            'totalQuota' => $doctor->total_quota,
            'remainingQuota' => $doctor->total_quota,
            'fee' => $doctor->fee,
        ];
    }

    public function index()
    {
        $doctors = Doctor::with('clinic')
            ->latest()
            ->get();

        return response()->json(
            $doctors->map(fn ($doctor) => $this->formatDoctor($doctor))
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'specialty' => 'nullable|string|max:255',
            'serviceId' => 'required|exists:clinics,id',
            'sipNumber' => 'nullable|string|max:255',
            'practiceDays' => 'nullable|array',
            'practiceHours' => 'nullable|string|max:255',
        ]);

        $doctor = Doctor::create([
            'doctor_code' => 'DOC-' . Str::upper(Str::random(6)),
            'clinic_id' => $validated['serviceId'],
            'name' => $validated['name'],
            'specialty' => $validated['specialty'] ?? null,
            'sip_number' => $validated['sipNumber'] ?? null,
            'schedule_days' => isset($validated['practiceDays'])
                ? implode(',', $validated['practiceDays'])
                : null,
            'schedule_hours' => $validated['practiceHours'] ?? null,
        ]);

        return response()->json(
            $this->formatDoctor($doctor->load('clinic')),
            201
        );
    }

    public function update(Request $request, $id)
    {
        $doctor = Doctor::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'specialty' => 'nullable|string|max:255',
            'serviceId' => 'sometimes|required|exists:clinics,id',
            'sipNumber' => 'nullable|string|max:255',
            'practiceDays' => 'nullable|array',
            'practiceHours' => 'nullable|string|max:255',
        ]);

        $data = [];

        if (array_key_exists('name', $validated)) {
            $data['name'] = $validated['name'];
        }

        if (array_key_exists('specialty', $validated)) {
            $data['specialty'] = $validated['specialty'];
        }

        if (array_key_exists('serviceId', $validated)) {
            $data['clinic_id'] = $validated['serviceId'];
        }

        if (array_key_exists('sipNumber', $validated)) {
            $data['sip_number'] = $validated['sipNumber'];
        }

        if (array_key_exists('practiceDays', $validated)) {
            $data['schedule_days'] = $validated['practiceDays']
                ? implode(',', $validated['practiceDays'])
                : null;
        }

        if (array_key_exists('practiceHours', $validated)) {
            $data['schedule_hours'] = $validated['practiceHours'];
        }

        $doctor->update($data);

        return response()->json(
            $this->formatDoctor($doctor->fresh()->load('clinic'))
        );
    }

    public function destroy($id)
    {
        $doctor = Doctor::findOrFail($id);

        $doctor->delete();

        return response()->json([
            'deleted' => true,
            'message' => 'Data dokter berhasil dihapus.',
        ]);
    }
}
