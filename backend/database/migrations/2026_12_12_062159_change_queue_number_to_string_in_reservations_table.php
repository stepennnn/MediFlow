<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reservations', function (Blueprint $table) {
            $table->string('queue_number')->change();
        });
    }

    public function down(): void
    {
        // Preserved as string to prevent data loss/type cast failure on alphanumeric queue numbers (e.g. U-001).
        Schema::table('reservations', function (Blueprint $table) {
            $table->string('queue_number')->change();
        });
    }
};
