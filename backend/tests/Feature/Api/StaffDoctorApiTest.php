<?php

namespace Tests\Feature\Api;

use App\Models\Doctor;
use App\Models\Schedule;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StaffDoctorApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_list_search_and_filter_doctors(): void
    {
        Doctor::create([
            'name' => 'dr. Hendra Wijaya, M.Kes',
            'specialization' => 'Dokter Umum',
            'phone' => '0811-9023-1120',
            'is_active' => true,
        ]);
        Doctor::create([
            'name' => 'dr. Sinta Dewi, Sp.M',
            'specialization' => 'Spesialis Mata',
            'phone' => '0817-6612-0094',
            'is_active' => false,
        ]);

        $this->getJson('/api/staff/doctors')
            ->assertOk()
            ->assertJsonPath('meta.total', 2);

        $this->getJson('/api/staff/doctors?search=Hendra')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.name', 'dr. Hendra Wijaya, M.Kes');

        $this->getJson('/api/staff/doctors?specialization=Mata')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.name', 'dr. Sinta Dewi, Sp.M');

        $this->getJson('/api/staff/doctors?is_active=true')
            ->assertOk()
            ->assertJsonPath('meta.total', 1);
    }

    public function test_can_create_show_update_and_delete_doctor(): void
    {
        $createResponse = $this->postJson('/api/staff/doctors', [
            'name' => 'dr. Bima Pramudya, Sp.JP',
            'specialization' => 'Spesialis Jantung',
            'phone' => '0812-7700-1122',
            'description' => 'Konsultan kardiologi klinik.',
            'is_active' => true,
        ]);

        $createResponse
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'dr. Bima Pramudya, Sp.JP')
            ->assertJsonPath('data.specialization', 'Spesialis Jantung');

        $doctorId = $createResponse->json('data.id');

        $this->getJson("/api/staff/doctors/{$doctorId}")
            ->assertOk()
            ->assertJsonPath('data.id', $doctorId);

        $this->putJson("/api/staff/doctors/{$doctorId}", [
            'phone' => '0812-7700-9999',
            'is_active' => false,
        ])
            ->assertOk()
            ->assertJsonPath('data.phone', '0812-7700-9999')
            ->assertJsonPath('data.is_active', false);

        $this->deleteJson("/api/staff/doctors/{$doctorId}")
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('doctors', ['id' => $doctorId]);
    }

    public function test_validates_doctor_payload(): void
    {
        $this->postJson('/api/staff/doctors', [
            'name' => '',
            'specialization' => '',
            'phone' => str_repeat('9', 25),
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'specialization', 'phone']);
    }

    public function test_cannot_delete_doctor_still_having_schedules(): void
    {
        $service = Service::create([
            'name' => 'Poli Umum',
            'price' => 85000,
            'is_active' => true,
        ]);
        $doctor = Doctor::create([
            'name' => 'dr. Hendra Wijaya, M.Kes',
            'specialization' => 'Dokter Umum',
            'is_active' => true,
        ]);
        Schedule::create([
            'doctor_id' => $doctor->id,
            'service_id' => $service->id,
            'practice_date' => '2026-12-14',
            'start_time' => '08:00:00',
            'end_time' => '14:00:00',
            'quota' => 30,
            'is_active' => true,
        ]);

        $this->deleteJson("/api/staff/doctors/{$doctor->id}")
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('doctors', ['id' => $doctor->id]);
    }

    public function test_returns_404_when_doctor_not_found(): void
    {
        $this->getJson('/api/staff/doctors/99999')->assertNotFound();
    }
}
