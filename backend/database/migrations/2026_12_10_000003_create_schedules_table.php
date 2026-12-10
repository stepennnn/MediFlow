<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')
                ->constrained('doctors')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->foreignId('service_id')
                ->constrained('services')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->date('practice_date');
            $table->time('start_time');
            $table->time('end_time');
            $table->unsignedInteger('quota');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(
                ['doctor_id', 'practice_date', 'start_time', 'end_time'],
                'schedules_doctor_slot_unique'
            );
            $table->index(['practice_date', 'is_active'], 'schedules_date_active_index');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('schedules');
    }
};
