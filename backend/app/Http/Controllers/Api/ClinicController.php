<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Clinic;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ClinicController extends Controller
{
    public function index()
    {
        return response()->json(
            Clinic::latest()->get()->map(fn ($clinic) => $this->formatClinic($clinic))
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:255', 'unique:clinics,clinic_code'],
            'name' => ['required', 'string', 'max:255'],
            'fee' => ['nullable', 'numeric', 'min:0'],
            'dailyQuota' => ['nullable', 'integer', 'min:1'],
            'status' => ['nullable', 'string', 'max:50'],
            'description' => ['nullable', 'string'],
            'room' => ['nullable', 'string', 'max:255'],
        ]);

        $clinic = Clinic::create([
            'clinic_code' => strtoupper($validated['code']),
            'name' => $validated['name'],
            'fee' => $validated['fee'] ?? 0,
            'daily_quota' => $validated['dailyQuota'] ?? 20,
            'status' => $validated['status'] ?? 'Aktif',
            'short_description' => $validated['description'] ?? '',
            'room' => $validated['room'] ?? 'Ruang Baru',
        ]);

        return response()->json($this->formatClinic($clinic), 201);
    }

    public function update(Request $request, string $id)
    {
        $clinic = Clinic::findOrFail($id);

        $validated = $request->validate([
            'code' => [
                'sometimes', 'required', 'string', 'max:255',
                Rule::unique('clinics', 'clinic_code')->ignore($clinic->id),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'fee' => ['sometimes', 'numeric', 'min:0'],
            'dailyQuota' => ['sometimes', 'integer', 'min:1'],
            'status' => ['sometimes', 'string', 'max:50'],
            'description' => ['sometimes', 'nullable', 'string'],
            'room' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);

        $mapping = [
            'code' => 'clinic_code',
            'name' => 'name',
            'fee' => 'fee',
            'dailyQuota' => 'daily_quota',
            'status' => 'status',
            'description' => 'short_description',
            'room' => 'room',
        ];

        $updates = [];

        foreach ($mapping as $frontend => $database) {
            if (array_key_exists($frontend, $validated)) {
                $updates[$database] = $validated[$frontend];
            }
        }

        if (isset($updates['clinic_code'])) {
            $updates['clinic_code'] = strtoupper($updates['clinic_code']);
        }

        $clinic->update($updates);

        return response()->json($this->formatClinic($clinic->fresh()));
    }

    public function destroy(string $id)
    {
        $clinic = Clinic::findOrFail($id);

        if ($clinic->reservations()->exists() || $clinic->doctors()->exists()) {
            return response()->json([
                'message' => 'Poliklinik masih memiliki data dokter atau pendaftaran.',
            ], 422);
        }

        $clinic->delete();

        return response()->json([
            'deleted' => true,
        ]);
    }

    private function formatClinic(Clinic $clinic): array
    {
        return [
            'id' => $clinic->id,
            'code' => $clinic->clinic_code,
            'name' => $clinic->name,
            'fee' => $clinic->fee,
            'dailyQuota' => $clinic->daily_quota,
            'status' => $clinic->status,
            'description' => $clinic->short_description,
            'room' => $clinic->room,
        ];
    }
}
