<?php

namespace Tests\Feature\Api;

use App\Models\Clinic;
use App\Models\Doctor;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class StaffScheduleApiTest extends TestCase
{
    use RefreshDatabase;

    private Clinic $clinic;

    private Doctor $doctor;

    protected function setUp(): void
    {
        parent::setUp();

        $staff = User::create([
            'name' => 'Admin Petugas',
            'email' => 'staff.schedule@mediflow.id',
            'password' => 'password123',
            'role' => 'petugas',
            'status' => 'Aktif',
        ]);
        Sanctum::actingAs($staff);

        $this->clinic = Clinic::create([
            'clinic_code' => 'POLI-UMUM',
            'name' => 'Poli Umum',
            'room' => 'Ruang 101',
            'fee' => 85000,
            'daily_quota' => 40,
            'status' => 'Aktif',
        ]);

        $this->doctor = Doctor::create([
            'doctor_code' => 'PDOK-02',
            'clinic_id' => $this->clinic->id,
            'name' => 'dr. Hendra Wijaya, M.Kes',
            'specialty' => 'Dokter Umum',
            'status' => 'Aktif',
        ]);
    }

    public function test_can_create_list_show_update_and_delete_schedule(): void
    {
        $createResponse = $this->postJson('/api/staff/schedules', [
            'doctor_id' => $this->doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => '2026-12-14',
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00',
            'end_time' => '12:00',
            'room' => 'Ruang 101',
            'quota' => 25,
            'status' => 'Tersedia',
        ]);

        $createResponse
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.doctor.name', 'dr. Hendra Wijaya, M.Kes')
            ->assertJsonPath('data.clinic.name', 'Poli Umum')
            ->assertJsonPath('data.remaining_quota', 25);

        $scheduleId = $createResponse->json('data.id');

        $this->getJson('/api/staff/schedules?search=Hendra&date=2026-12-14')
            ->assertOk()
            ->assertJsonPath('meta.total', 1);

        $this->putJson("/api/staff/schedules/{$scheduleId}", [
            'quota' => 30,
            'status' => 'Tutup',
        ])
            ->assertOk()
            ->assertJsonPath('data.quota', 30)
            ->assertJsonPath('data.status', 'Tutup');

        $this->deleteJson("/api/staff/schedules/{$scheduleId}")
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_rejects_duplicate_and_overlapping_schedules_with_422(): void
    {
        Schedule::create([
            'doctor_id' => $this->doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => '2026-12-14',
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'quota' => 20,
            'filled' => 0,
            'status' => 'Tersedia',
        ]);

        // Duplicate exact slot -> 422
        $this->postJson('/api/staff/schedules', [
            'doctor_id' => $this->doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => '2026-12-14',
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00',
            'end_time' => '12:00',
            'quota' => 15,
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonValidationErrors(['start_time']);

        // Overlapping slot -> 422
        $this->postJson('/api/staff/schedules', [
            'doctor_id' => $this->doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => '2026-12-14',
            'session_name' => 'Sesi Siang',
            'start_time' => '10:00',
            'end_time' => '14:00',
            'quota' => 15,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['start_time']);

        // Adjacent non-overlapping slot -> 201
        $this->postJson('/api/staff/schedules', [
            'doctor_id' => $this->doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => '2026-12-14',
            'session_name' => 'Sesi Siang',
            'start_time' => '12:00',
            'end_time' => '16:00',
            'quota' => 15,
        ])->assertCreated();
    }
}
