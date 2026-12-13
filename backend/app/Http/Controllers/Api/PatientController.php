<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PatientController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::where('role', 'pasien');

        if ($request->filled('search')) {
            $search = trim((string) $request->query('search'));
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('mrn', 'like', "%{$search}%")
                    ->orWhere('nik', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status') && $request->query('status') !== 'ALL') {
            $query->where('status', (string) $request->query('status'));
        }

        $patients = $query->latest()->get()->map(fn (User $patient) => $this->formatPatient($patient))->values();

        return $this->successResponse(
            $patients,
            'Daftar pasien berhasil diambil.',
            200,
            ['total' => $patients->count()]
        );
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $patient = User::where('role', 'pasien')->findOrFail($id);

        if (! $request->has('birth_date') && $request->has('birthDate')) {
            $request->merge(['birth_date' => $request->input('birthDate')]);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($patient->id),
            ],
            'phone' => ['sometimes', 'nullable', 'string', 'max:20'],
            'birth_date' => ['sometimes', 'nullable', 'date'],
            'gender' => ['sometimes', 'nullable', Rule::in(['Laki-laki', 'Perempuan'])],
            'address' => ['sometimes', 'nullable', 'string'],
            'mrn' => ['sometimes', 'nullable', 'string', Rule::unique('users', 'mrn')->ignore($patient->id)],
            'nik' => ['sometimes', 'nullable', 'string', 'max:20', Rule::unique('users', 'nik')->ignore($patient->id)],
            'status' => ['sometimes', 'required', Rule::in(['Aktif', 'Nonaktif'])],
        ]);

        $patient->update($validated);

        return $this->successResponse(
            $this->formatPatient($patient->fresh()),
            'Data pasien berhasil diperbarui.'
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function formatPatient(User $patient): array
    {
        return [
            'id' => (int) $patient->id,
            'name' => $patient->name,
            'mrn' => $patient->mrn ?? '',
            'nik' => $patient->nik ?? '',
            'phone' => $patient->phone ?? '',
            'email' => $patient->email,
            'gender' => $patient->gender ?? '',
            'status' => $patient->status,
            'registration_date' => $patient->created_at?->format('Y-m-d'),
            'birth_date' => $patient->birth_date?->format('Y-m-d'),
            'address' => $patient->address ?? '',
        ];
    }
}
