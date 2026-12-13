<?php

namespace Tests\Feature\Api;

use App\Models\Clinic;
use App\Models\Doctor;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class StaffServiceApiTest extends TestCase
{
    use RefreshDatabase;

    private User $staff;

    protected function setUp(): void
    {
        parent::setUp();

        $this->staff = User::create([
            'name' => 'Admin Petugas',
            'email' => 'staff.service@mediflow.id',
            'password' => 'password123',
            'role' => 'petugas',
            'status' => 'Aktif',
        ]);

        Sanctum::actingAs($this->staff);
    }

    public function test_can_list_search_and_filter_clinics_via_services_endpoint(): void
    {
        Clinic::create([
            'clinic_code' => 'POLI-UMUM',
            'name' => 'Poli Umum',
            'short_description' => 'Pemeriksaan kesehatan umum',
            'room' => 'Ruang 101',
            'fee' => 85000,
            'daily_quota' => 40,
            'status' => 'Aktif',
        ]);
        Clinic::create([
            'clinic_code' => 'POLI-MATA',
            'name' => 'Poli Mata',
            'short_description' => 'Pemeriksaan mata',
            'room' => 'Ruang 205',
            'fee' => 165000,
            'daily_quota' => 15,
            'status' => 'Nonaktif',
        ]);

        $this->getJson('/api/staff/services')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('meta.total', 2);

        $this->getJson('/api/staff/services?search=Umum')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.clinic_code', 'POLI-UMUM');

        $this->getJson('/api/staff/services?status=Nonaktif')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.name', 'Poli Mata');
    }

    public function test_can_create_show_update_and_delete_clinic(): void
    {
        $createResponse = $this->postJson('/api/staff/services', [
            'clinic_code' => 'POLI-JANTUNG',
            'name' => 'Poli Jantung',
            'short_description' => 'Pemeriksaan jantung dan EKG',
            'room' => 'Ruang 204',
            'fee' => 250000,
            'daily_quota' => 18,
            'status' => 'Aktif',
        ]);

        $createResponse
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.clinic_code', 'POLI-JANTUNG')
            ->assertJsonPath('data.fee', 250000);

        $clinicId = $createResponse->json('data.id');

        $this->getJson("/api/staff/services/{$clinicId}")
            ->assertOk()
            ->assertJsonPath('data.id', $clinicId);

        $this->putJson("/api/staff/services/{$clinicId}", [
            'name' => 'Poli Jantung & Pembuluh Darah',
            'fee' => 275000,
            'status' => 'Nonaktif',
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Poli Jantung & Pembuluh Darah')
            ->assertJsonPath('data.status', 'Nonaktif');

        $this->deleteJson("/api/staff/services/{$clinicId}")
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('clinics', ['id' => $clinicId]);
    }

    public function test_validates_clinic_payload_with_json_envelope(): void
    {
        $this->postJson('/api/staff/services', [
            'clinic_code' => '',
            'name' => '',
            'fee' => -1000,
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonValidationErrors(['clinic_code', 'name', 'fee']);
    }

    public function test_cannot_delete_clinic_with_doctors_returns_409(): void
    {
        $clinic = Clinic::create([
            'clinic_code' => 'POLI-ANAK',
            'name' => 'Poli Anak',
            'fee' => 175000,
            'daily_quota' => 25,
            'status' => 'Aktif',
        ]);

        Doctor::create([
            'doctor_code' => 'PDOK-ANAK-1',
            'clinic_id' => $clinic->id,
            'name' => 'dr. Farah Aulia, Sp.A',
            'specialty' => 'Spesialis Anak',
            'status' => 'Aktif',
        ]);

        $this->deleteJson("/api/staff/services/{$clinic->id}")
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('clinics', ['id' => $clinic->id]);
    }

    public function test_returns_404_envelope_when_clinic_not_found(): void
    {
        $this->getJson('/api/staff/services/99999')
            ->assertNotFound()
            ->assertJsonPath('success', false);
    }
}
