<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('doctors', function (Blueprint $table) {
            $table->string('phone', 20)->nullable()->after('room');
            $table->text('description')->nullable()->after('phone');
            $table->string('status', 30)->default('Aktif')->after('description');

            $table->index('status', 'doctors_status_index');
        });
    }

    public function down(): void
    {
        Schema::table('doctors', function (Blueprint $table) {
            $table->dropIndex('doctors_status_index');
            $table->dropColumn(['phone', 'description', 'status']);
        });
    }
};
