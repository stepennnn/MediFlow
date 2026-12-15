<?php

namespace Tests\Feature\Api;

use App\Models\Clinic;
use App\Models\Doctor;
use App\Models\Reservation;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BackendHardeningApiTest extends TestCase
{
    use RefreshDatabase;

    private User $patient1;

    private User $patient2;

    private User $staff;

    private Clinic $clinic;

    private Clinic $otherClinic;

    private Doctor $doctor;

    private Doctor $otherDoctor;

    private Schedule $todaySchedule;

    protected function setUp(): void
    {
        parent::setUp();

        $this->patient1 = User::create([
            'name' => 'Ahmad Fauzi',
            'email' => 'ahmad.harden@mediflow.id',
            'password' => 'password123',
            'role' => 'pasien',
            'mrn' => 'RM-2026-0001',
            'status' => 'Aktif',
        ]);

        $this->patient2 = User::create([
            'name' => 'Siti Rahmawati',
            'email' => 'siti.harden@mediflow.id',
            'password' => 'password123',
            'role' => 'pasien',
            'mrn' => 'RM-2026-0002',
            'status' => 'Aktif',
        ]);

        $this->staff = User::create([
            'name' => 'Rina Kusuma',
            'email' => 'staff.harden@mediflow.id',
            'password' => 'password123',
            'role' => 'petugas',
            'status' => 'Aktif',
        ]);

        $this->clinic = Clinic::create([
            'clinic_code' => 'POLI-UMUM',
            'name' => 'Poli Umum',
            'room' => 'Ruang 101',
            'fee' => 85000,
            'daily_quota' => 40,
            'status' => 'Aktif',
        ]);

        $this->otherClinic = Clinic::create([
            'clinic_code' => 'POLI-GIGI',
            'name' => 'Poli Gigi',
            'room' => 'Ruang 104',
            'fee' => 150000,
            'daily_quota' => 20,
            'status' => 'Aktif',
        ]);

        $this->doctor = Doctor::create([
            'doctor_code' => 'PDOK-H1',
            'clinic_id' => $this->clinic->id,
            'name' => 'dr. Hendra Wijaya, M.Kes',
            'specialty' => 'Dokter Umum',
            'room' => 'Ruang 101',
            'fee' => 85000,
            'status' => 'Aktif',
        ]);

        $this->otherDoctor = Doctor::create([
            'doctor_code' => 'PDOK-H2',
            'clinic_id' => $this->otherClinic->id,
            'name' => 'drg. Nadia Larasati, Sp.KG',
            'specialty' => 'Konservasi Gigi',
            'room' => 'Ruang 104',
            'fee' => 150000,
            'status' => 'Aktif',
        ]);

        $this->todaySchedule = Schedule::create([
            'doctor_id' => $this->doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => today()->toDateString(),
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'room' => 'Ruang 101',
            'quota' => 5,
            'filled' => 0,
            'status' => 'Tersedia',
        ]);
    }

    public function test_public_doctors_hides_past_schedules_and_booking_rejects_past_inactive_closed_and_duplicate(): void
    {
        $pastSchedule = Schedule::create([
            'doctor_id' => $this->doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => today()->subDay()->toDateString(),
            'session_name' => 'Sesi Kemarin',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'quota' => 10,
            'filled' => 0,
            'status' => 'Tersedia',
        ]);

        $closedSchedule = Schedule::create([
            'doctor_id' => $this->doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => today()->addDay()->toDateString(),
            'session_name' => 'Sesi Tutup',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'quota' => 10,
            'filled' => 0,
            'status' => 'Tutup',
        ]);

        $holidaySchedule = Schedule::create([
            'doctor_id' => $this->doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => today()->addDays(2)->toDateString(),
            'session_name' => 'Sesi Libur',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'quota' => 10,
            'filled' => 0,
            'status' => 'Libur',
        ]);

        // Public doctors must only return today/future available schedules
        $publicRes = $this->getJson('/api/public/doctors')->assertOk();
        $hendraData = collect($publicRes->json('data'))->firstWhere('id', $this->doctor->id);
        $sessionIds = collect($hendraData['sessions'])->pluck('schedule_id')->all();
        $this->assertContains($this->todaySchedule->id, $sessionIds);
        $this->assertNotContains($pastSchedule->id, $sessionIds);

        $token1 = $this->patient1->createToken('p1')->plainTextToken;

        // Past schedule rejected -> 422
        $this->withToken($token1)->postJson('/api/patient/reservations', ['schedule_id' => $pastSchedule->id])
            ->assertUnprocessable()
            ->assertJsonPath('success', false);
        $this->assertSame(0, $pastSchedule->fresh()->filled);

        // Tutup & Libur rejected -> 422
        $this->withToken($token1)->postJson('/api/patient/reservations', ['schedule_id' => $closedSchedule->id])
            ->assertUnprocessable()
            ->assertJsonPath('success', false);

        $this->withToken($token1)->postJson('/api/patient/reservations', ['schedule_id' => $holidaySchedule->id])
            ->assertUnprocessable()
            ->assertJsonPath('success', false);

        // Inactive doctor rejected -> 422
        $this->doctor->update(['status' => 'Cuti']);
        $this->withToken($token1)->postJson('/api/patient/reservations', ['schedule_id' => $this->todaySchedule->id])
            ->assertUnprocessable()
            ->assertJsonPath('success', false);
        $this->doctor->update(['status' => 'Aktif']);

        // Inactive clinic rejected -> 422
        $this->clinic->update(['status' => 'Nonaktif']);
        $this->withToken($token1)->postJson('/api/patient/reservations', ['schedule_id' => $this->todaySchedule->id])
            ->assertUnprocessable()
            ->assertJsonPath('success', false);
        $this->clinic->update(['status' => 'Aktif']);

        // Valid booking succeeds, then duplicate active booking by same patient rejected -> 422
        $this->withToken($token1)->postJson('/api/patient/reservations', ['schedule_id' => $this->todaySchedule->id])
            ->assertCreated();
        $this->assertSame(1, $this->todaySchedule->fresh()->filled);

        $this->withToken($token1)->postJson('/api/patient/reservations', ['schedule_id' => $this->todaySchedule->id])
            ->assertUnprocessable()
            ->assertJsonPath('success', false);
        $this->assertSame(1, $this->todaySchedule->fresh()->filled);
    }

    public function test_patient_cannot_cancel_other_patients_or_completed_reservation(): void
    {
        $token1 = $this->patient1->createToken('p1')->plainTextToken;
        $token2 = $this->patient2->createToken('p2')->plainTextToken;

        $created = $this->withToken($token1)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->todaySchedule->id,
        ])->assertCreated();
        $reservationId = $created->json('data.id');

        // Patient 2 tries to cancel Patient 1's reservation -> 403
        $this->app['auth']->forgetGuards();
        $this->withToken($token2)->postJson("/api/patient/reservations/{$reservationId}/cancel")
            ->assertStatus(403)
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('reservations', ['id' => $reservationId, 'status' => 'confirmed']);
        $this->assertSame(1, $this->todaySchedule->fresh()->filled);

        // Completed reservation cannot be cancelled by patient -> 409
        Reservation::whereKey($reservationId)->update(['status' => 'completed', 'queue_status' => 'completed']);
        $this->app['auth']->forgetGuards();
        $this->withToken($token1)->postJson("/api/patient/reservations/{$reservationId}/cancel")
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('reservations', ['id' => $reservationId, 'status' => 'completed']);
        $this->assertSame(1, $this->todaySchedule->fresh()->filled);
    }

    public function test_staff_reservation_status_transitions_preserve_quota_integrity(): void
    {
        $this->todaySchedule->update(['quota' => 1]);
        $token1 = $this->patient1->createToken('p1')->plainTextToken;
        $token2 = $this->patient2->createToken('p2')->plainTextToken;
        $staffToken = $this->staff->createToken('staff')->plainTextToken;

        $res1 = $this->withToken($token1)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->todaySchedule->id,
        ])->assertCreated();
        $res1Id = $res1->json('data.id');
        $this->assertSame(1, $this->todaySchedule->fresh()->filled);

        // Staff cancels confirmed reservation -> filled 1 -> 0
        $this->app['auth']->forgetGuards();
        $this->withToken($staffToken)->patchJson("/api/staff/reservations/{$res1Id}", ['status' => 'cancelled'])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'Dibatalkan');
        $this->assertSame(0, $this->todaySchedule->fresh()->filled);

        // Staff reactivates cancelled -> confirmed -> filled 0 -> 1
        $this->withToken($staffToken)->patchJson("/api/staff/reservations/{$res1Id}", ['status' => 'confirmed'])
            ->assertOk()
            ->assertJsonPath('data.status', 'Terkonfirmasi');
        $this->assertSame(1, $this->todaySchedule->fresh()->filled);

        // Cancel res1 again, let patient2 fill the 1 slot, then reactivating res1 must fail with 409
        $this->withToken($staffToken)->patchJson("/api/staff/reservations/{$res1Id}", ['status' => 'cancelled'])
            ->assertOk();
        $this->assertSame(0, $this->todaySchedule->fresh()->filled);

        $this->app['auth']->forgetGuards();
        $res2 = $this->withToken($token2)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->todaySchedule->id,
        ])->assertCreated();
        $res2Id = $res2->json('data.id');
        $this->assertSame(1, $this->todaySchedule->fresh()->filled);

        $this->app['auth']->forgetGuards();
        $this->withToken($staffToken)->patchJson("/api/staff/reservations/{$res1Id}", ['status' => 'confirmed'])
            ->assertStatus(409)
            ->assertJsonPath('success', false);
        $this->assertSame(1, $this->todaySchedule->fresh()->filled);

        // Transition completed -> cancelled rejected with 409 without changing quota
        $this->withToken($staffToken)->patchJson("/api/staff/reservations/{$res2Id}", ['status' => 'completed'])
            ->assertOk();
        $this->assertSame(1, $this->todaySchedule->fresh()->filled);

        $this->withToken($staffToken)->patchJson("/api/staff/reservations/{$res2Id}", ['status' => 'cancelled'])
            ->assertStatus(409)
            ->assertJsonPath('success', false);
        $this->assertDatabaseHas('reservations', ['id' => $res2Id, 'status' => 'completed']);
        $this->assertSame(1, $this->todaySchedule->fresh()->filled);
    }

    public function test_schedule_update_protects_relations_filled_and_minimum_quota(): void
    {
        $token1 = $this->patient1->createToken('p1')->plainTextToken;
        $token2 = $this->patient2->createToken('p2')->plainTextToken;
        $staffToken = $this->staff->createToken('staff')->plainTextToken;

        $this->withToken($token1)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->todaySchedule->id,
        ])->assertCreated();

        $this->app['auth']->forgetGuards();
        $this->withToken($token2)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->todaySchedule->id,
        ])->assertCreated();

        $this->assertSame(2, $this->todaySchedule->fresh()->filled);

        $this->app['auth']->forgetGuards();

        // Changing doctor_id on schedule with reservations -> 409
        $this->withToken($staffToken)->putJson("/api/staff/schedules/{$this->todaySchedule->id}", [
            'doctor_id' => $this->otherDoctor->id,
        ])
            ->assertStatus(409)
            ->assertJsonPath('success', false);
        $this->assertSame($this->doctor->id, $this->todaySchedule->fresh()->doctor_id);

        // Changing clinic_id on schedule with reservations -> 409
        $this->withToken($staffToken)->putJson("/api/staff/schedules/{$this->todaySchedule->id}", [
            'clinic_id' => $this->otherClinic->id,
        ])
            ->assertStatus(409)
            ->assertJsonPath('success', false);
        $this->assertSame($this->clinic->id, $this->todaySchedule->fresh()->clinic_id);

        // Manual modification of filled -> 422
        $this->withToken($staffToken)->putJson("/api/staff/schedules/{$this->todaySchedule->id}", [
            'filled' => 0,
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonValidationErrors(['filled']);
        $this->assertSame(2, $this->todaySchedule->fresh()->filled);

        // Reducing quota below active reservations (2) -> 422
        $this->withToken($staffToken)->putJson("/api/staff/schedules/{$this->todaySchedule->id}", [
            'quota' => 1,
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonValidationErrors(['quota']);
        $this->assertSame(5, $this->todaySchedule->fresh()->quota);

        // Safe update (e.g. room & higher quota) still succeeds -> 200
        $this->withToken($staffToken)->putJson("/api/staff/schedules/{$this->todaySchedule->id}", [
            'room' => 'Ruang 109',
            'quota' => 10,
        ])
            ->assertOk()
            ->assertJsonPath('data.room', 'Ruang 109')
            ->assertJsonPath('data.quota', 10);
    }

    public function test_inactive_patient_and_staff_cannot_login(): void
    {
        $this->patient1->update(['status' => 'Nonaktif']);
        $this->staff->update(['status' => 'Nonaktif']);

        $this->postJson('/api/patient/login', [
            'email' => $this->patient1->email,
            'password' => 'password123',
        ])
            ->assertStatus(403)
            ->assertJsonPath('success', false);

        $this->postJson('/api/staff/login', [
            'identifier' => $this->staff->email,
            'password' => 'password123',
        ])
            ->assertStatus(403)
            ->assertJsonPath('success', false);
    }

    public function test_public_queue_lookup_masks_sensitive_patient_data_while_staff_queue_keeps_full_data(): void
    {
        $token1 = $this->patient1->createToken('p1')->plainTextToken;
        $staffToken = $this->staff->createToken('staff')->plainTextToken;

        $created = $this->withToken($token1)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->todaySchedule->id,
        ])->assertCreated();

        $bookingCode = ltrim($created->json('data.booking_code'), '#');

        // Public lookup masks patient_name and mrn
        $publicLookup = $this->getJson("/api/public/queue/lookup?code={$bookingCode}")
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.queue_number', 'U-001');

        $this->assertNotSame('Ahmad Fauzi', $publicLookup->json('data.patient_name'));
        $this->assertSame('Ah*** Fa***', $publicLookup->json('data.patient_name'));
        $this->assertNotSame('RM-2026-0001', $publicLookup->json('data.mrn'));
        $this->assertSame('********0001', $publicLookup->json('data.mrn'));

        // Staff queue returns full patient_name and mrn
        $this->app['auth']->forgetGuards();
        $this->withToken($staffToken)->getJson('/api/staff/queue')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.0.patient_name', 'Ahmad Fauzi')
            ->assertJsonPath('data.0.mrn', 'RM-2026-0001');
    }
}
