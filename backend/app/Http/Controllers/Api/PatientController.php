<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PatientController extends Controller
{
    public function index()
    {
        $patients = User::where('role', 'pasien')
            ->latest()
            ->get();

        return response()->json(
            $patients->map(fn ($patient) => $this->formatPatient($patient))
        );
    }

    public function update(Request $request, $id)
    {
        $patient = User::where('role', 'pasien')->findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($patient->id),
            ],
            'phone' => 'sometimes|nullable|string|max:20',
            'birthDate' => 'sometimes|nullable|date',
            'gender' => [
                'sometimes',
                'nullable',
                Rule::in(['Laki-laki', 'Perempuan']),
            ],
            'address' => 'sometimes|nullable|string',
            'mrn' => [
                'sometimes',
                'nullable',
                'string',
                Rule::unique('users', 'mrn')->ignore($patient->id),
            ],
            'nik' => [
                'sometimes',
                'nullable',
                'string',
                Rule::unique('users', 'nik')->ignore($patient->id),
            ],
            'status' => [
                'sometimes',
                'required',
                Rule::in(['Aktif', 'Nonaktif']),
            ],
        ]);

        if (array_key_exists('birthDate', $validated)) {
            $validated['birth_date'] = $validated['birthDate'];
            unset($validated['birthDate']);
        }

        $patient->update($validated);

        return response()->json(
            $this->formatPatient($patient->fresh())
        );
    }

    private function formatPatient(User $patient)
    {
        return [
            'id' => $patient->id,
            'name' => $patient->name,
            'mrn' => $patient->mrn ?? '',
            'nik' => $patient->nik ?? '',
            'phone' => $patient->phone ?? '',
            'email' => $patient->email,
            'gender' => $patient->gender ?? '',
            'status' => $patient->status,
            'registrationDate' => $patient->created_at?->format('Y-m-d'),
            'birthDate' => $patient->birth_date,
            'address' => $patient->address ?? '',
        ];
    }
}
