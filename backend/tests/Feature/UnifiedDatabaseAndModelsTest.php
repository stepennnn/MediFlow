<?php

namespace Tests\Feature;

use App\Models\Clinic;
use App\Models\Doctor;
use App\Models\Reservation;
use App\Models\Schedule;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use InvalidArgumentException;
use Tests\TestCase;

class UnifiedDatabaseAndModelsTest extends TestCase
{
    use RefreshDatabase;

    public function test_unified_migrations_create_expected_tables_and_columns(): void
    {
        foreach (['users', 'personal_access_tokens', 'clinics', 'doctors', 'schedules', 'reservations'] as $table) {
            $this->assertTrue(Schema::hasTable($table), "Expected table [{$table}] to exist.");
        }

        $this->assertTrue(Schema::hasColumns('users', [
            'role', 'phone', 'birth_date', 'gender', 'address', 'mrn', 'nik', 'status',
        ]));
        $this->assertTrue(Schema::hasColumns('clinics', [
            'clinic_code', 'name', 'short_description', 'room', 'fee', 'daily_quota', 'status',
        ]));
        $this->assertTrue(Schema::hasColumns('doctors', [
            'doctor_code', 'clinic_id', 'name', 'specialty', 'room', 'phone', 'description', 'status', 'sip_number',
        ]));
        $this->assertTrue(Schema::hasColumns('schedules', [
            'doctor_id', 'clinic_id', 'date', 'session_name', 'start_time', 'end_time', 'room', 'quota', 'filled', 'status',
        ]));
        $this->assertTrue(Schema::hasColumns('reservations', [
            'user_id', 'clinic_id', 'doctor_id', 'schedule_id', 'booking_code', 'queue_number', 'appointment_date', 'status', 'queue_status',
        ]));
    }

    public function test_database_seeder_is_idempotent(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('users', 5);
        $this->assertDatabaseCount('clinics', 6);
        $this->assertDatabaseCount('doctors', 8);
        $this->assertDatabaseCount('schedules', 10);

        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('users', 5);
        $this->assertDatabaseCount('clinics', 6);
        $this->assertDatabaseCount('doctors', 8);
        $this->assertDatabaseCount('schedules', 10);
    }

    public function test_models_relations_casts_and_sanctum_tokens_work(): void
    {
        $this->seed(DatabaseSeeder::class);

        $patient = User::where('email', 'ahmad.fauzi@mediflow.id')->firstOrFail();
        $clinic = Clinic::where('clinic_code', 'POLI-UMUM')->firstOrFail();
        $doctor = Doctor::where('doctor_code', 'PDOK-02')->firstOrFail();
        $schedule = Schedule::where('doctor_id', $doctor->id)->firstOrFail();

        $token = $patient->createToken('test-patient-token')->plainTextToken;
        $this->assertNotEmpty($token);
        $this->assertDatabaseCount('personal_access_tokens', 1);

        $serializedUser = $patient->toArray();
        $this->assertArrayNotHasKey('password', $serializedUser);
        $this->assertArrayNotHasKey('remember_token', $serializedUser);

        $reservation = Reservation::create([
            'user_id' => $patient->id,
            'clinic_id' => $clinic->id,
            'doctor_id' => $doctor->id,
            'schedule_id' => $schedule->id,
            'booking_code' => 'MF-TEST0001',
            'queue_number' => 'U-001',
            'appointment_date' => '2026-12-14',
            'session_label' => $schedule->session_name,
            'time_slot' => '08:00 - 11:30 WIB',
            'status' => 'confirmed',
            'queue_status' => 'waiting',
            'fee' => $doctor->fee,
            'patient_name' => $patient->name,
            'mrn' => $patient->mrn,
        ]);

        $this->assertSame($patient->id, $reservation->user->id);
        $this->assertSame($clinic->id, $reservation->clinic->id);
        $this->assertSame($doctor->id, $reservation->doctor->id);
        $this->assertSame($schedule->id, $reservation->schedule->id);

        $this->assertTrue($clinic->doctors->contains($doctor));
        $this->assertTrue($clinic->schedules->contains($schedule));
        $this->assertTrue($clinic->reservations->contains($reservation));
        $this->assertTrue($doctor->schedules->contains($schedule));
        $this->assertTrue($doctor->reservations->contains($reservation));
        $this->assertTrue($schedule->reservations->contains($reservation));
        $this->assertTrue($patient->reservations->contains($reservation));
        $this->assertSame(30, $schedule->remainingQuota());
    }

    public function test_duplicate_schedule_slot_is_rejected_by_unique_constraint(): void
    {
        $this->seed(DatabaseSeeder::class);

        $existing = Schedule::firstOrFail();

        $this->expectException(UniqueConstraintViolationException::class);

        Schedule::create([
            'doctor_id' => $existing->doctor_id,
            'clinic_id' => $existing->clinic_id,
            'date' => $existing->date->format('Y-m-d'),
            'session_name' => 'Sesi Duplikat',
            'start_time' => $existing->start_time,
            'end_time' => $existing->end_time,
            'room' => $existing->room,
            'quota' => 10,
            'filled' => 0,
            'status' => 'Tersedia',
        ]);
    }

    public function test_reservation_rejects_mismatched_schedule_doctor_or_clinic(): void
    {
        $this->seed(DatabaseSeeder::class);

        $patient = User::where('role', 'pasien')->firstOrFail();
        $doctor1 = Doctor::where('doctor_code', 'PDOK-01')->firstOrFail();
        $doctor2 = Doctor::where('doctor_code', 'PDOK-02')->firstOrFail();
        $scheduleOfDoctor1 = Schedule::where('doctor_id', $doctor1->id)->firstOrFail();

        $this->expectException(InvalidArgumentException::class);

        Reservation::create([
            'user_id' => $patient->id,
            'clinic_id' => $doctor2->clinic_id,
            'doctor_id' => $doctor2->id,
            'schedule_id' => $scheduleOfDoctor1->id,
            'booking_code' => 'MF-MISMATCH1',
            'queue_number' => 'U-099',
            'appointment_date' => '2026-12-14',
            'session_label' => 'Sesi Pagi',
            'time_slot' => '09:00 - 12:00 WIB',
            'status' => 'confirmed',
            'queue_status' => 'waiting',
            'fee' => $doctor2->fee,
            'patient_name' => $patient->name,
        ]);
    }

    public function test_restrict_foreign_keys_prevent_deleting_records_with_dependencies(): void
    {
        $this->seed(DatabaseSeeder::class);

        $patient = User::where('role', 'pasien')->firstOrFail();
        $clinic = Clinic::where('clinic_code', 'POLI-UMUM')->firstOrFail();
        $doctor = Doctor::where('doctor_code', 'PDOK-02')->firstOrFail();
        $schedule = Schedule::where('doctor_id', $doctor->id)->firstOrFail();

        Reservation::create([
            'user_id' => $patient->id,
            'clinic_id' => $clinic->id,
            'doctor_id' => $doctor->id,
            'schedule_id' => $schedule->id,
            'booking_code' => 'MF-RESTRICT1',
            'queue_number' => 'U-002',
            'appointment_date' => '2026-12-14',
            'session_label' => $schedule->session_name,
            'time_slot' => '08:00 - 11:30 WIB',
            'status' => 'confirmed',
            'queue_status' => 'waiting',
            'fee' => $doctor->fee,
            'patient_name' => $patient->name,
        ]);

        foreach ([$schedule, $doctor, $clinic] as $record) {
            try {
                $record->delete();
                $this->fail('Expected QueryException when deleting '.get_class($record).' with dependencies.');
            } catch (QueryException) {
                $this->assertTrue($record->exists());
            }
        }
    }
}
