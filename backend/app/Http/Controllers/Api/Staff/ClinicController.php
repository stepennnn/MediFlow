<?php

namespace App\Http\Controllers\Api\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\StoreClinicRequest;
use App\Http\Requests\Staff\UpdateClinicRequest;
use App\Http\Resources\ClinicResource;
use App\Models\Clinic;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClinicController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Clinic::query()->withCount(['doctors', 'schedules']);

        if ($request->filled('search')) {
            $search = trim((string) $request->query('search'));
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('clinic_code', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%")
                    ->orWhere('room', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status') && $request->query('status') !== 'ALL') {
            $query->where('status', (string) $request->query('status'));
        }

        $clinics = $query->orderBy('name')->get();

        return $this->successResponse(
            ClinicResource::collection($clinics)->resolve(),
            'Daftar layanan poliklinik berhasil diambil.',
            200,
            ['total' => $clinics->count()]
        );
    }

    public function show(Clinic $service): JsonResponse
    {
        $service->loadCount(['doctors', 'schedules']);

        return $this->successResponse(
            (new ClinicResource($service))->resolve(),
            'Detail layanan poliklinik berhasil diambil.'
        );
    }

    public function store(StoreClinicRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['daily_quota'] = $data['daily_quota'] ?? 20;
        $data['status'] = $data['status'] ?? 'Aktif';

        $clinic = Clinic::create($data);
        $clinic->loadCount(['doctors', 'schedules']);

        return $this->successResponse(
            (new ClinicResource($clinic))->resolve(),
            'Layanan poliklinik berhasil ditambahkan.',
            201
        );
    }

    public function update(UpdateClinicRequest $request, Clinic $service): JsonResponse
    {
        $service->update($request->validated());
        $service->refresh()->loadCount(['doctors', 'schedules']);

        return $this->successResponse(
            (new ClinicResource($service))->resolve(),
            'Layanan poliklinik berhasil diperbarui.'
        );
    }

    public function destroy(Clinic $service): JsonResponse
    {
        if (
            $service->doctors()->exists()
            || $service->schedules()->exists()
            || $service->reservations()->exists()
        ) {
            return $this->errorResponse(
                'Poliklinik tidak dapat dihapus karena masih memiliki data dokter, jadwal praktik, atau reservasi.',
                409
            );
        }

        try {
            $service->delete();
        } catch (QueryException $exception) {
            if ((string) $exception->getCode() === '23000') {
                return $this->errorResponse(
                    'Poliklinik tidak dapat dihapus karena masih terhubung dengan data lain.',
                    409
                );
            }

            throw $exception;
        }

        return $this->successResponse(null, 'Layanan poliklinik berhasil dihapus.');
    }
}
