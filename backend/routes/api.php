<?php

use App\Http\Controllers\Api\PatientAuthController;
use App\Http\Controllers\Api\PatientController;
use App\Http\Controllers\Api\PublicController;
use App\Http\Controllers\Api\QueueController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\Staff\ClinicController;
use App\Http\Controllers\Api\Staff\DoctorController;
use App\Http\Controllers\Api\Staff\ScheduleController;
use App\Http\Controllers\Api\StaffAuthController;
use App\Http\Controllers\Api\StaffDashboardController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| 1. PUBLIC ENDPOINTS (No Authentication Required)
|--------------------------------------------------------------------------
*/
Route::get('/hello', function () {
    return response()->json([
        'success' => true,
        'message' => 'MediFlow API terhubung.',
        'data' => ['status' => 'connected'],
    ]);
});

Route::post('/patient/register', [PatientAuthController::class, 'register'])
    ->middleware('throttle:10,1');
Route::post('/patient/login', [PatientAuthController::class, 'login'])
    ->middleware('throttle:10,1');
Route::post('/staff/login', [StaffAuthController::class, 'login'])
    ->middleware('throttle:10,1');

Route::get('/user', fn (Request $request) => $request->user())
    ->middleware('auth:sanctum');

Route::prefix('public')->group(function () {
    Route::get('/clinics', [PublicController::class, 'clinics']);
    Route::get('/doctors', [PublicController::class, 'doctors']);
    Route::get('/queue/panels', [QueueController::class, 'panels']);
    Route::get('/queue/lookup', [QueueController::class, 'lookup']);
});

/*
|--------------------------------------------------------------------------
| 2. PATIENT ENDPOINTS (Sanctum + Role: pasien)
|--------------------------------------------------------------------------
*/
Route::prefix('patient')
    ->middleware(['auth:sanctum', 'role:pasien'])
    ->group(function () {
        Route::post('/logout', [PatientAuthController::class, 'logout']);
        Route::get('/profile', [PatientAuthController::class, 'profile']);
        Route::put('/profile', [PatientAuthController::class, 'updateProfile']);
        Route::put('/password', [PatientAuthController::class, 'updatePassword']);

        Route::get('/reservations', [ReservationController::class, 'index']);
        Route::post('/reservations', [ReservationController::class, 'store']);
        Route::post('/reservations/{reservation}/cancel', [ReservationController::class, 'cancel']);
        Route::get('/tickets/{code}', [ReservationController::class, 'show']);
    });

/*
|--------------------------------------------------------------------------
| 3. STAFF ENDPOINTS (Sanctum + Role: petugas)
|--------------------------------------------------------------------------
*/
Route::prefix('staff')
    ->middleware(['auth:sanctum', 'role:petugas'])
    ->group(function () {
        Route::post('/logout', [StaffAuthController::class, 'logout']);
        Route::get('/dashboard', [StaffDashboardController::class, 'index']);

        Route::apiResource('services', ClinicController::class);
        Route::apiResource('doctors', DoctorController::class);
        Route::apiResource('schedules', ScheduleController::class);

        Route::get('/queue', [QueueController::class, 'staffIndex']);
        Route::patch('/queue/{reservation}/status', [QueueController::class, 'updateStatus']);
        Route::post('/queue/call-next', [QueueController::class, 'callNext']);

        Route::get('/reservations', [ReservationController::class, 'staffIndex']);
        Route::patch('/reservations/{reservation}', [ReservationController::class, 'staffUpdate']);

        Route::get('/patients', [PatientController::class, 'index']);
        Route::put('/patients/{id}', [PatientController::class, 'update']);

        Route::get('/reports', [ReportController::class, 'index']);
    });
