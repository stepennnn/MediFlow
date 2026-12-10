<?php

namespace App\Http\Controllers\Api\Staff;

use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\StoreServiceRequest;
use App\Http\Requests\Staff\UpdateServiceRequest;
use App\Http\Resources\ServiceResource;
use App\Models\Service;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Service::query()->withCount('schedules');

        if ($request->filled('search')) {
            $search = trim((string) $request->query('search'));
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->has('is_active') && $request->query('is_active') !== '') {
            $isActive = filter_var($request->query('is_active'), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
            if ($isActive !== null) {
                $query->where('is_active', $isActive);
            }
        }

        $services = $query->orderBy('name')->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar layanan berhasil diambil.',
            'data' => ServiceResource::collection($services)->resolve(),
            'meta' => [
                'total' => $services->count(),
            ],
        ]);
    }

    public function show(Service $service): JsonResponse
    {
        $service->loadCount('schedules');

        return response()->json([
            'success' => true,
            'message' => 'Detail layanan berhasil diambil.',
            'data' => (new ServiceResource($service))->resolve(),
        ]);
    }

    public function store(StoreServiceRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['is_active'] = $data['is_active'] ?? true;

        $service = Service::create($data);
        $service->loadCount('schedules');

        return response()->json([
            'success' => true,
            'message' => 'Layanan berhasil ditambahkan.',
            'data' => (new ServiceResource($service))->resolve(),
        ], 201);
    }

    public function update(UpdateServiceRequest $request, Service $service): JsonResponse
    {
        $service->update($request->validated());
        $service->refresh()->loadCount('schedules');

        return response()->json([
            'success' => true,
            'message' => 'Layanan berhasil diperbarui.',
            'data' => (new ServiceResource($service))->resolve(),
        ]);
    }

    public function destroy(Service $service): JsonResponse
    {
        if ($service->schedules()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Layanan tidak dapat dihapus karena masih digunakan pada jadwal praktik.',
            ], 409);
        }

        try {
            $service->delete();
        } catch (QueryException $exception) {
            if ((string) $exception->getCode() === '23000') {
                return response()->json([
                    'success' => false,
                    'message' => 'Layanan tidak dapat dihapus karena masih terhubung dengan data lain.',
                ], 409);
            }

            throw $exception;
        }

        return response()->json([
            'success' => true,
            'message' => 'Layanan berhasil dihapus.',
            'data' => null,
        ]);
    }
}
