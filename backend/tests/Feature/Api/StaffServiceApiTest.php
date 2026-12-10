<?php

namespace Tests\Feature\Api;

use App\Models\Doctor;
use App\Models\Schedule;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StaffServiceApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_list_search_and_filter_services(): void
    {
        Service::create([
            'name' => 'Poli Umum',
            'description' => 'Pemeriksaan kesehatan umum',
            'price' => 85000,
            'is_active' => true,
        ]);
        Service::create([
            'name' => 'Poli Mata',
            'description' => 'Pemeriksaan refraksi mata',
            'price' => 165000,
            'is_active' => false,
        ]);

        $this->getJson('/api/staff/services')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('meta.total', 2);

        $this->getJson('/api/staff/services?search=Umum')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.name', 'Poli Umum');

        $this->getJson('/api/staff/services?is_active=false')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.name', 'Poli Mata');
    }

    public function test_can_create_show_update_and_delete_service(): void
    {
        $createResponse = $this->postJson('/api/staff/services', [
            'name' => 'Poli Jantung',
            'description' => 'Pemeriksaan jantung dan EKG',
            'price' => 250000,
            'is_active' => true,
        ]);

        $createResponse
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'Poli Jantung')
            ->assertJsonPath('data.price', 250000)
            ->assertJsonPath('data.is_active', true);

        $serviceId = $createResponse->json('data.id');

        $this->getJson("/api/staff/services/{$serviceId}")
            ->assertOk()
            ->assertJsonPath('data.id', $serviceId)
            ->assertJsonPath('data.name', 'Poli Jantung');

        $this->putJson("/api/staff/services/{$serviceId}", [
            'name' => 'Poli Jantung & Pembuluh Darah',
            'price' => 275000,
            'is_active' => false,
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Poli Jantung & Pembuluh Darah')
            ->assertJsonPath('data.price', 275000)
            ->assertJsonPath('data.is_active', false);

        $this->deleteJson("/api/staff/services/{$serviceId}")
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('services', ['id' => $serviceId]);
    }

    public function test_validates_service_payload(): void
    {
        $this->postJson('/api/staff/services', [
            'name' => '',
            'price' => -1000,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'price']);
    }

    public function test_cannot_delete_service_still_used_by_schedule(): void
    {
        $service = Service::create([
            'name' => 'Poli Anak',
            'description' => 'Layanan anak',
            'price' => 175000,
            'is_active' => true,
        ]);
        $doctor = Doctor::create([
            'name' => 'dr. Farah Aulia, Sp.A',
            'specialization' => 'Spesialis Anak',
            'phone' => '0813-5521-4409',
            'is_active' => true,
        ]);
        Schedule::create([
            'doctor_id' => $doctor->id,
            'service_id' => $service->id,
            'practice_date' => '2026-12-14',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'quota' => 20,
            'is_active' => true,
        ]);

        $this->deleteJson("/api/staff/services/{$service->id}")
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('services', ['id' => $service->id]);
    }

    public function test_returns_404_when_service_not_found(): void
    {
        $this->getJson('/api/staff/services/99999')->assertNotFound();
    }
}
