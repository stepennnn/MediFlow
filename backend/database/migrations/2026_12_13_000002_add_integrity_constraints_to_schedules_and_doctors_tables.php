<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('doctors', function (Blueprint $table) {
            $table->dropForeign(['clinic_id']);
            $table->foreign('clinic_id')
                ->references('id')
                ->on('clinics')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
        });

        Schema::table('schedules', function (Blueprint $table) {
            $table->dropForeign(['doctor_id']);
            $table->dropForeign(['clinic_id']);

            $table->foreign('doctor_id')
                ->references('id')
                ->on('doctors')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->foreign('clinic_id')
                ->references('id')
                ->on('clinics')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->unique(
                ['doctor_id', 'date', 'start_time', 'end_time'],
                'schedules_doctor_slot_unique'
            );
            $table->index(['date', 'status'], 'schedules_date_status_index');
        });
    }

    public function down(): void
    {
        Schema::table('schedules', function (Blueprint $table) {
            $table->dropForeign(['doctor_id']);
            $table->dropForeign(['clinic_id']);
            $table->dropIndex('schedules_date_status_index');
            $table->dropUnique('schedules_doctor_slot_unique');

            $table->foreign('doctor_id')->references('id')->on('doctors')->cascadeOnDelete();
            $table->foreign('clinic_id')->references('id')->on('clinics')->cascadeOnDelete();
        });

        Schema::table('doctors', function (Blueprint $table) {
            $table->dropForeign(['clinic_id']);
            $table->foreign('clinic_id')->references('id')->on('clinics')->cascadeOnDelete();
        });
    }
};
