<?php

namespace Tests\Feature\Api;

use App\Models\Clinic;
use App\Models\Doctor;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReservationQueueDashboardReportApiTest extends TestCase
{
    use RefreshDatabase;

    private User $patient1;

    private User $patient2;

    private User $staff;

    private Clinic $clinic;

    private Doctor $doctor;

    private Schedule $schedule;

    protected function setUp(): void
    {
        parent::setUp();

        $this->patient1 = User::create([
            'name' => 'Ahmad Fauzi',
            'email' => 'p1@mediflow.id',
            'password' => 'password123',
            'role' => 'pasien',
            'mrn' => 'RM-2026-0001',
            'status' => 'Aktif',
        ]);

        $this->patient2 = User::create([
            'name' => 'Siti Rahmawati',
            'email' => 'p2@mediflow.id',
            'password' => 'password123',
            'role' => 'pasien',
            'mrn' => 'RM-2026-0002',
            'status' => 'Aktif',
        ]);

        $this->staff = User::create([
            'name' => 'Rina Kusuma',
            'email' => 'staff@mediflow.id',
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

        $this->doctor = Doctor::create([
            'doctor_code' => 'PDOK-02',
            'clinic_id' => $this->clinic->id,
            'name' => 'dr. Hendra Wijaya, M.Kes',
            'specialty' => 'Dokter Umum',
            'room' => 'Ruang 101',
            'fee' => 85000,
            'status' => 'Aktif',
        ]);

        $this->schedule = Schedule::create([
            'doctor_id' => $this->doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => today()->toDateString(),
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'room' => 'Ruang 101',
            'quota' => 1,
            'filled' => 0,
            'status' => 'Tersedia',
        ]);
    }

    public function test_reservation_uses_schedule_id_prevents_overbooking_and_restores_quota_on_cancel(): void
    {
        $token1 = $this->patient1->createToken('p1')->plainTextToken;
        $token2 = $this->patient2->createToken('p2')->plainTextToken;

        // Public doctors endpoint derives sessions & remaining quota from Schedule
        $this->getJson('/api/public/doctors')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.0.sessions.0.schedule_id', $this->schedule->id)
            ->assertJsonPath('data.0.sessions.0.remaining', 1);

        // Patient 1 books the last remaining slot (quota = 1)
        $res1 = $this->withToken($token1)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->schedule->id,
        ]);

        $res1
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.schedule_id', $this->schedule->id)
            ->assertJsonPath('data.queue_number', 'U-001');

        $this->schedule->refresh();
        $this->assertSame(1, $this->schedule->filled);
        $this->assertSame('Penuh', $this->schedule->status);

        // Patient 2 tries to book same full schedule -> rejected with 422 (prevents double booking)
        $this->app['auth']->forgetGuards();
        $this->withToken($token2)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->schedule->id,
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false);

        // Patient 1 cancels reservation -> quota restored cleanly
        $this->app['auth']->forgetGuards();
        $reservationId = $res1->json('data.id');
        $this->withToken($token1)->postJson("/api/patient/reservations/{$reservationId}/cancel")
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'cancelled');

        $this->schedule->refresh();
        $this->assertSame(0, $this->schedule->filled);
        $this->assertSame('Hampir Penuh', $this->schedule->status);

        // Cancelling a second time returns 409 and never decrements filled below 0
        $this->withToken($token1)->postJson("/api/patient/reservations/{$reservationId}/cancel")
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        $this->assertSame(0, $this->schedule->fresh()->filled);

        // Now Patient 2 can book the freed slot
        $this->app['auth']->forgetGuards();
        $this->withToken($token2)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->schedule->id,
        ])->assertCreated();
    }

    public function test_queue_management_dashboard_and_reports_work_without_corrupting_quota(): void
    {
        $this->schedule->update(['quota' => 5]);
        $patientToken = $this->patient1->createToken('p1')->plainTextToken;
        $staffToken = $this->staff->createToken('staff')->plainTextToken;

        $created = $this->withToken($patientToken)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->schedule->id,
        ])->assertCreated();

        $reservationId = $created->json('data.id');
        $bookingCode = ltrim($created->json('data.booking_code'), '#');

        // Public queue panels & booking lookup
        $this->getJson('/api/public/queue/panels')
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->getJson("/api/public/queue/lookup?code={$bookingCode}")
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.queue_number', 'U-001');

        // Staff calls next queue & updates queue status (must not alter schedule.filled)
        $this->app['auth']->forgetGuards();
        $this->withToken($staffToken)->postJson('/api/staff/queue/call-next', [
            'clinic_id' => $this->clinic->id,
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'Sedang Dipanggil');

        $this->withToken($staffToken)->patchJson("/api/staff/queue/{$reservationId}/status", [
            'status' => 'Selesai',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'Selesai');

        $this->assertSame(1, $this->schedule->fresh()->filled);

        // Staff dashboard includes today_schedules & metrics
        $this->withToken($staffToken)->getJson('/api/staff/dashboard')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.metrics.today_reservations', 1)
            ->assertJsonCount(1, 'data.today_schedules');

        // Staff reports
        $this->withToken($staffToken)->getJson('/api/staff/reports?period=7d')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.summary.total_reservations', 1)
            ->assertJsonPath('data.summary.completed_reservations', 1);
    }
}
