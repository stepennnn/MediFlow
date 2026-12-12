
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('mrn')->nullable()->unique();
            $table->string('nik', 20)->nullable()->unique();
            $table->string('status')->default('Aktif');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['mrn']);
            $table->dropUnique(['nik']);
            $table->dropColumn(['mrn', 'nik', 'status']);
        });
    }
};
