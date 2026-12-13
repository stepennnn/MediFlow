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
use Illuminate\Support\Str;

class DoctorController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Doctor::query()->with('clinic')->withCount('schedules');

        if ($request->filled('search')) {
            $search = trim((string) $request->query('search'));
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('doctor_code', 'like', "%{$search}%")
                    ->orWhere('specialty', 'like', "%{$search}%")
                    ->orWhere('sip_number', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        if ($request->filled('specialty') && $request->query('specialty') !== 'ALL') {
            $specialty = trim((string) $request->query('specialty'));
            $query->where('specialty', 'like', "%{$specialty}%");
        }

        if ($request->filled('clinic_id') && $request->query('clinic_id') !== 'ALL') {
            $query->where('clinic_id', (int) $request->query('clinic_id'));
        }

        if ($request->filled('status') && $request->query('status') !== 'ALL') {
            $query->where('status', (string) $request->query('status'));
        }

        $doctors = $query->orderBy('name')->get();

        return $this->successResponse(
            DoctorResource::collection($doctors)->resolve(),
            'Daftar dokter berhasil diambil.',
            200,
            ['total' => $doctors->count()]
        );
    }

    public function show(Doctor $doctor): JsonResponse
    {
        $doctor->load('clinic')->loadCount('schedules');

        return $this->successResponse(
            (new DoctorResource($doctor))->resolve(),
            'Detail dokter berhasil diambil.'
        );
    }

    public function store(StoreDoctorRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['doctor_code'] = $data['doctor_code'] ?? 'DOC-'.Str::upper(Str::random(6));
        $data['status'] = $data['status'] ?? 'Aktif';
        $data['total_quota'] = $data['total_quota'] ?? 0;
        $data['fee'] = $data['fee'] ?? 0;

        $doctor = Doctor::create($data);
        $doctor->load('clinic')->loadCount('schedules');

        return $this->successResponse(
            (new DoctorResource($doctor))->resolve(),
            'Dokter berhasil ditambahkan.',
            201
        );
    }

    public function update(UpdateDoctorRequest $request, Doctor $doctor): JsonResponse
    {
        $doctor->update($request->validated());
        $doctor->refresh()->load('clinic')->loadCount('schedules');

        return $this->successResponse(
            (new DoctorResource($doctor))->resolve(),
            'Data dokter berhasil diperbarui.'
        );
    }

    public function destroy(Doctor $doctor): JsonResponse
    {
        if ($doctor->schedules()->exists() || $doctor->reservations()->exists()) {
            return $this->errorResponse(
                'Dokter tidak dapat dihapus karena masih memiliki jadwal praktik atau reservasi.',
                409
            );
        }

        try {
            $doctor->delete();
        } catch (QueryException $exception) {
            if ((string) $exception->getCode() === '23000') {
                return $this->errorResponse(
                    'Dokter tidak dapat dihapus karena masih terhubung dengan data lain.',
                    409
                );
            }

            throw $exception;
        }

        return $this->successResponse(null, 'Data dokter berhasil dihapus.');
    }
}
