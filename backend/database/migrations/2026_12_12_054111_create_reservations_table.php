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
    Schema::create('reservations', function (Blueprint $table) {
        $table->id();

        // Relationships
        $table->foreignId('user_id')->constrained()->cascadeOnDelete();
        $table->foreignId('clinic_id')->constrained()->cascadeOnDelete();
        $table->foreignId('doctor_id')->constrained()->cascadeOnDelete();

        // Booking information
        $table->string('booking_code')->unique();
        $table->string('queue_number');
        $table->date('appointment_date');
        $table->string('session_label');
        $table->string('time_slot');

        // Reservation status
        $table->string('status')->default('confirmed');
        $table->string('queue_status')->default('waiting');

        // Patient and payment information
        $table->unsignedInteger('fee')->default(0);
        $table->string('patient_name');
        $table->string('mrn')->nullable();

        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reservations');
    }
};
