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
    Schema::table('doctors', function (Blueprint $table) {
        $table->unsignedInteger('remaining_quota')->default(0);
        $table->json('sessions')->nullable();
    });
}




    /**
     * Reverse the migrations.
     */
    public function down(): void
{
    Schema::table('doctors', function (Blueprint $table) {
        $table->dropColumn(['remaining_quota', 'sessions']);
    });
}
};
