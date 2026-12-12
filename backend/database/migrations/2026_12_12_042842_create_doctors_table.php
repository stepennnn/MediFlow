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
    Schema::create('doctors', function (Blueprint $table) {
        $table->id();

        $table->string('doctor_code')->unique();
        $table->foreignId('clinic_id')->constrained()->cascadeOnDelete();

        $table->string('name');
        $table->string('specialty')->nullable();
        $table->string('room')->nullable();

        $table->string('schedule_days')->nullable();
        $table->string('schedule_hours')->nullable();

        $table->unsignedInteger('total_quota')->default(0);
        $table->unsignedInteger('fee')->default(0);

        $table->string('experience')->nullable();
        $table->string('sip_number')->nullable();

        $table->timestamps();
    });
}


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('doctors');
    }
};
