<?php

namespace App\Http\Controllers\Api\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\StoreDoctorRequest;
use App\Http\Requests\Staff\UpdateDoctorRequest;
use App\Http\Resources\DoctorResource;
use App\Models\Doctor;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DoctorController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Doctor::query()->withCount('schedules');

        if ($request->filled('search')) {
            $search = trim((string) $request->query('search'));
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('specialization', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('specialization')) {
            $specialization = trim((string) $request->query('specialization'));
            $query->where('specialization', 'like', "%{$specialization}%");
        }

        if ($request->has('is_active') && $request->query('is_active') !== '') {
            $isActive = filter_var($request->query('is_active'), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
            if ($isActive !== null) {
                $query->where('is_active', $isActive);
            }
        }

        $doctors = $query->orderBy('name')->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar dokter berhasil diambil.',
            'data' => DoctorResource::collection($doctors)->resolve(),
            'meta' => [
                'total' => $doctors->count(),
            ],
        ]);
    }

    public function show(Doctor $doctor): JsonResponse
    {
        $doctor->loadCount('schedules');

        return response()->json([
            'success' => true,
            'message' => 'Detail dokter berhasil diambil.',
            'data' => (new DoctorResource($doctor))->resolve(),
        ]);
    }

    public function store(StoreDoctorRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['is_active'] = $data['is_active'] ?? true;

        $doctor = Doctor::create($data);
        $doctor->loadCount('schedules');

        return response()->json([
            'success' => true,
            'message' => 'Dokter berhasil ditambahkan.',
            'data' => (new DoctorResource($doctor))->resolve(),
        ], 201);
    }

    public function update(UpdateDoctorRequest $request, Doctor $doctor): JsonResponse
    {
        $doctor->update($request->validated());
        $doctor->refresh()->loadCount('schedules');

        return response()->json([
            'success' => true,
            'message' => 'Data dokter berhasil diperbarui.',
            'data' => (new DoctorResource($doctor))->resolve(),
        ]);
    }

    public function destroy(Doctor $doctor): JsonResponse
    {
        if ($doctor->schedules()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Dokter tidak dapat dihapus karena masih memiliki jadwal praktik.',
            ], 409);
        }

        try {
            $doctor->delete();
        } catch (QueryException $exception) {
            if ((string) $exception->getCode() === '23000') {
                return response()->json([
                    'success' => false,
                    'message' => 'Dokter tidak dapat dihapus karena masih terhubung dengan data lain.',
                ], 409);
            }

            throw $exception;
        }

        return response()->json([
            'success' => true,
            'message' => 'Data dokter berhasil dihapus.',
            'data' => null,
        ]);
    }
}
