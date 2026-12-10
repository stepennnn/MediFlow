<?php

use App\Http\Controllers\Api\Staff\DoctorController;
use App\Http\Controllers\Api\Staff\ScheduleController;
use App\Http\Controllers\Api\Staff\ServiceController;
use Illuminate\Support\Facades\Route;

Route::prefix('staff')->group(function () {
    Route::apiResource('services', ServiceController::class);
    Route::apiResource('doctors', DoctorController::class);
    Route::apiResource('schedules', ScheduleController::class);
});
