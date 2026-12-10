<?php

namespace Tests\Feature\Api;

use App\Models\Doctor;
use App\Models\Schedule;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StaffScheduleApiTest extends TestCase
{
    use RefreshDatabase;

    private Doctor $doctor;

    private Service $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->doctor = Doctor::create([
            'name' => 'dr. Hendra Wijaya, M.Kes',
            'specialization' => 'Dokter Umum',
            'phone' => '0811-9023-1120',
            'is_active' => true,
        ]);

        $this->service = Service::create([
            'name' => 'Poli Umum',
            'description' => 'Pemeriksaan kesehatan umum',
            'price' => 85000,
            'is_active' => true,
        ]);
    }

    public function test_can_create_list_show_update_and_delete_schedule(): void
    {
        $createResponse = $this->postJson('/api/staff/schedules', [
            'doctor_id' => $this->doctor->id,
            'service_id' => $this->service->id,
            'practice_date' => '2026-12-14',
            'start_time' => '08:00',
            'end_time' => '12:00',
            'quota' => 25,
            'is_active' => true,
        ]);

        $createResponse
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.doctor_id', $this->doctor->id)
            ->assertJsonPath('data.service_id', $this->service->id)
            ->assertJsonPath('data.start_time', '08:00')
            ->assertJsonPath('data.end_time', '12:00')
            ->assertJsonPath('data.doctor.name', 'dr. Hendra Wijaya, M.Kes')
            ->assertJsonPath('data.service.name', 'Poli Umum');

        $scheduleId = $createResponse->json('data.id');

        $this->getJson('/api/staff/schedules?search=Hendra&practice_date=2026-12-14')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $scheduleId);

        $this->getJson("/api/staff/schedules/{$scheduleId}")
            ->assertOk()
            ->assertJsonPath('data.id', $scheduleId);

        // Updating quota on the same slot must not conflict with itself.
        $this->putJson("/api/staff/schedules/{$scheduleId}", [
            'quota' => 30,
            'is_active' => false,
        ])
            ->assertOk()
            ->assertJsonPath('data.quota', 30)
            ->assertJsonPath('data.is_active', false);

        $this->deleteJson("/api/staff/schedules/{$scheduleId}")
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('schedules', ['id' => $scheduleId]);
    }

    public function test_validates_schedule_relations_time_order_and_quota(): void
    {
        $this->postJson('/api/staff/schedules', [
            'doctor_id' => 99999,
            'service_id' => 99999,
            'practice_date' => '2026-12-14',
            'start_time' => '14:00',
            'end_time' => '10:00',
            'quota' => 0,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['doctor_id', 'service_id', 'end_time', 'quota']);
    }

    public function test_rejects_duplicate_and_overlapping_doctor_schedules_with_422(): void
    {
        Schedule::create([
            'doctor_id' => $this->doctor->id,
            'service_id' => $this->service->id,
            'practice_date' => '2026-12-14',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'quota' => 20,
            'is_active' => true,
        ]);

        // Exact duplicate slot -> 422 (must never be 500)
        $this->postJson('/api/staff/schedules', [
            'doctor_id' => $this->doctor->id,
            'service_id' => $this->service->id,
            'practice_date' => '2026-12-14',
            'start_time' => '08:00',
            'end_time' => '12:00',
            'quota' => 15,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['start_time']);

        // Overlapping slot -> 422
        $this->postJson('/api/staff/schedules', [
            'doctor_id' => $this->doctor->id,
            'service_id' => $this->service->id,
            'practice_date' => '2026-12-14',
            'start_time' => '10:00',
            'end_time' => '14:00',
            'quota' => 15,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['start_time']);

        // Adjacent non-overlapping slot -> 201 Created
        $adjacent = $this->postJson('/api/staff/schedules', [
            'doctor_id' => $this->doctor->id,
            'service_id' => $this->service->id,
            'practice_date' => '2026-12-14',
            'start_time' => '12:00',
            'end_time' => '16:00',
            'quota' => 15,
        ])->assertCreated();

        // Updating adjacent slot so it overlaps the first schedule -> 422
        $this->putJson('/api/staff/schedules/'.$adjacent->json('data.id'), [
            'start_time' => '11:00',
            'end_time' => '15:00',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['start_time']);
    }

    public function test_can_filter_schedules_by_doctor_service_and_status(): void
    {
        $otherDoctor = Doctor::create([
            'name' => 'dr. Farah Aulia, Sp.A',
            'specialization' => 'Spesialis Anak',
            'is_active' => true,
        ]);
        $otherService = Service::create([
            'name' => 'Poli Anak',
            'price' => 175000,
            'is_active' => true,
        ]);

        Schedule::create([
            'doctor_id' => $this->doctor->id,
            'service_id' => $this->service->id,
            'practice_date' => '2026-12-14',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'quota' => 20,
            'is_active' => true,
        ]);
        Schedule::create([
            'doctor_id' => $otherDoctor->id,
            'service_id' => $otherService->id,
            'practice_date' => '2026-12-15',
            'start_time' => '09:00:00',
            'end_time' => '13:00:00',
            'quota' => 15,
            'is_active' => false,
        ]);

        $this->getJson("/api/staff/schedules?doctor_id={$otherDoctor->id}")
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.doctor.name', 'dr. Farah Aulia, Sp.A');

        $this->getJson("/api/staff/schedules?service_id={$this->service->id}&is_active=true")
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.service.name', 'Poli Umum');
    }

    public function test_returns_404_when_schedule_not_found(): void
    {
        $this->getJson('/api/staff/schedules/99999')->assertNotFound();
    }
}
