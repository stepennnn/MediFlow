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
    Schema::create('clinics', function (Blueprint $table) {
        $table->id();
        $table->string('clinic_code')->unique();
        $table->string('name');
        $table->text('short_description')->nullable();
        $table->string('room')->nullable();
        $table->unsignedInteger('fee')->default(0);
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('clinics');
    }


};
