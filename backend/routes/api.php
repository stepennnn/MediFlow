<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\PatientAuthController;
use App\Http\Controllers\Api\PublicController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\QueueController;
use App\Http\Controllers\Api\StaffAuthController;
use App\Http\Controllers\Api\StaffDashboardController;
use App\Http\Controllers\Api\ClinicController;
use App\Http\Controllers\Api\DoctorController;
use App\Http\Controllers\Api\ScheduleController;
use App\Http\Controllers\Api\PatientController;
use App\Http\Controllers\Api\ReportController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/hello', function () {
    return response()->json([
        'message' => 'Hello from MediFlow! buat ngetes',
        'status' => 'connected'
    ]);
});

Route::post('/patient/register', [PatientAuthController::class, 'register']);
Route::post('/patient/login', [PatientAuthController::class, 'login']);
Route::post('/patient/logout', [PatientAuthController::class, 'logout'])
    ->middleware('auth:sanctum');
Route::get('/patient/profile', [PatientAuthController::class, 'profile'])
    ->middleware('auth:sanctum');
Route::put('/patient/profile', [PatientAuthController::class, 'updateProfile'])
    ->middleware('auth:sanctum');
Route::get('/public/clinics', [PublicController::class, 'clinics']);
Route::get('/public/doctors', [PublicController::class, 'doctors']);
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/patient/reservations', [ReservationController::class, 'index']);
    Route::post('/patient/reservations', [ReservationController::class, 'store']);
    Route::get('/patient/tickets/{code}', [ReservationController::class, 'show']);
});
Route::get('/public/queue/panels', [QueueController::class, 'panels']);
Route::get('/public/queue/lookup', [QueueController::class, 'lookup']);
Route::post('/staff/login', [StaffAuthController::class, 'login']);
Route::post('/staff/logout', [StaffAuthController::class, 'logout'])
    ->middleware('auth:sanctum');
Route::get('/staff/dashboard', [StaffDashboardController::class, 'index'])
    ->middleware('auth:sanctum');
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/staff/services', [ClinicController::class, 'index']);
    Route::post('/staff/services', [ClinicController::class, 'store']);
    Route::put('/staff/services/{id}', [ClinicController::class, 'update']);
    Route::delete('/staff/services/{id}', [ClinicController::class, 'destroy']);
});
Route::get('/staff/queue', [QueueController::class, 'staffIndex']);
Route::get('/staff/reservations', [ReservationController::class, 'staffIndex']);
Route::get('/staff/doctors', [DoctorController::class, 'index']);
Route::post('/staff/doctors', [DoctorController::class, 'store']);
Route::put('/staff/doctors/{id}', [DoctorController::class, 'update']);
Route::delete('/staff/doctors/{id}', [DoctorController::class, 'destroy']);
Route::get('/staff/schedules', [ScheduleController::class, 'index']);
Route::post('/staff/schedules', [ScheduleController::class, 'store']);
Route::put('/staff/schedules/{id}', [ScheduleController::class, 'update']);
Route::delete('/staff/schedules/{id}', [ScheduleController::class, 'destroy']);
Route::get('/staff/patients', [PatientController::class, 'index']);
Route::put('/staff/patients/{id}', [PatientController::class, 'update']);
Route::get('/staff/reports', [ReportController::class, 'index']);