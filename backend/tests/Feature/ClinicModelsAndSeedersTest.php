<?php

namespace Tests\Feature;

use App\Models\Doctor;
use App\Models\Schedule;
use App\Models\Service;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClinicModelsAndSeedersTest extends TestCase
{
    use RefreshDatabase;

    public function test_database_seeder_populates_clinic_data_idempotently(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('services', 5);
        $this->assertDatabaseCount('doctors', 5);
        $this->assertDatabaseCount('schedules', 7);

        // Re-running seeder must not create duplicate records.
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('services', 5);
        $this->assertDatabaseCount('doctors', 5);
        $this->assertDatabaseCount('schedules', 7);
    }

    public function test_clinic_model_relationships_and_casts_work(): void
    {
        $this->seed(DatabaseSeeder::class);

        $service = Service::where('name', 'Poli Umum')->firstOrFail();
        $doctor = Doctor::where('name', 'dr. Hendra Wijaya, M.Kes')->firstOrFail();
        $schedule = Schedule::with(['doctor', 'service'])
            ->where('doctor_id', $doctor->id)
            ->firstOrFail();

        $this->assertSame('85000.00', $service->price);
        $this->assertTrue($service->is_active);
        $this->assertCount(2, $service->schedules);

        $this->assertTrue($doctor->is_active);
        $this->assertCount(2, $doctor->schedules);

        $this->assertSame($doctor->id, $schedule->doctor->id);
        $this->assertSame($service->id, $schedule->service->id);
        $this->assertIsInt($schedule->quota);
        $this->assertTrue($schedule->is_active);
    }
}
