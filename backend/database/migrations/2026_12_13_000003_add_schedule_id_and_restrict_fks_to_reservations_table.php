<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reservations', function (Blueprint $table) {
            $table->foreignId('schedule_id')
                ->after('doctor_id')
                ->constrained('schedules')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->dropForeign(['user_id']);
            $table->dropForeign(['clinic_id']);
            $table->dropForeign(['doctor_id']);

            $table->foreign('user_id')
                ->references('id')
                ->on('users')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->foreign('clinic_id')
                ->references('id')
                ->on('clinics')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->foreign('doctor_id')
                ->references('id')
                ->on('doctors')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->index(['appointment_date', 'clinic_id'], 'reservations_date_clinic_index');
            $table->index(['schedule_id', 'status'], 'reservations_schedule_status_index');
        });
    }

    public function down(): void
    {
        Schema::table('reservations', function (Blueprint $table) {
            $table->dropForeign(['schedule_id']);
            $table->dropIndex('reservations_date_clinic_index');
            $table->dropIndex('reservations_schedule_status_index');
            $table->dropColumn('schedule_id');

            $table->dropForeign(['user_id']);
            $table->dropForeign(['clinic_id']);
            $table->dropForeign(['doctor_id']);

            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('clinic_id')->references('id')->on('clinics')->cascadeOnDelete();
            $table->foreign('doctor_id')->references('id')->on('doctors')->cascadeOnDelete();
        });
    }
};
