<?php

namespace Tests\Feature\Api;

use App\Models\Clinic;
use App\Models\Doctor;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class StaffDoctorApiTest extends TestCase
{
    use RefreshDatabase;

    private Clinic $clinic;

    protected function setUp(): void
    {
        parent::setUp();

        $staff = User::create([
            'name' => 'Admin Petugas',
            'email' => 'staff.doctor@mediflow.id',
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
    }

    public function test_can_list_search_and_filter_doctors(): void
    {
        Doctor::create([
            'doctor_code' => 'PDOK-01',
            'clinic_id' => $this->clinic->id,
            'name' => 'dr. Hendra Wijaya, M.Kes',
            'specialty' => 'Dokter Umum',
            'phone' => '0811-9023-1120',
            'status' => 'Aktif',
        ]);
        Doctor::create([
            'doctor_code' => 'PDOK-02',
            'clinic_id' => $this->clinic->id,
            'name' => 'dr. Sinta Dewi, Sp.M',
            'specialty' => 'Spesialis Mata',
            'phone' => '0817-6612-0094',
            'status' => 'Cuti',
        ]);

        $this->getJson('/api/staff/doctors')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('meta.total', 2);

        $this->getJson('/api/staff/doctors?search=Hendra')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.name', 'dr. Hendra Wijaya, M.Kes');

        $this->getJson('/api/staff/doctors?specialty=Mata&status=Cuti')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.status', 'Cuti');
    }

    public function test_can_create_show_update_and_delete_doctor(): void
    {
        $createResponse = $this->postJson('/api/staff/doctors', [
            'clinic_id' => $this->clinic->id,
            'name' => 'dr. Bima Pramudya, Sp.JP',
            'specialty' => 'Spesialis Jantung',
            'phone' => '0812-7700-1122',
            'description' => 'Konsultan kardiologi klinik.',
            'status' => 'Aktif',
            'sip_number' => '446/SIP-JP/2025/001',
        ]);

        $createResponse
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'dr. Bima Pramudya, Sp.JP')
            ->assertJsonPath('data.clinic.id', $this->clinic->id);

        $doctorId = $createResponse->json('data.id');

        $this->getJson("/api/staff/doctors/{$doctorId}")
            ->assertOk()
            ->assertJsonPath('data.id', $doctorId);

        $this->putJson("/api/staff/doctors/{$doctorId}", [
            'phone' => '0812-7700-9999',
            'status' => 'Cuti',
        ])
            ->assertOk()
            ->assertJsonPath('data.phone', '0812-7700-9999')
            ->assertJsonPath('data.status', 'Cuti');

        $this->deleteJson("/api/staff/doctors/{$doctorId}")
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('doctors', ['id' => $doctorId]);
    }

    public function test_cannot_delete_doctor_still_having_schedules_returns_409(): void
    {
        $doctor = Doctor::create([
            'doctor_code' => 'PDOK-LOCK',
            'clinic_id' => $this->clinic->id,
            'name' => 'dr. Hendra Wijaya, M.Kes',
            'specialty' => 'Dokter Umum',
            'status' => 'Aktif',
        ]);

        Schedule::create([
            'doctor_id' => $doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => '2026-12-14',
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'quota' => 20,
            'filled' => 0,
            'status' => 'Tersedia',
        ]);

        $this->deleteJson("/api/staff/doctors/{$doctor->id}")
            ->assertStatus(409)
            ->assertJsonPath('success', false);
    }
}
