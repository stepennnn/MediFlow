<?php

namespace Tests\Feature\Api;

use App\Models\Clinic;
use App\Models\Doctor;
use App\Models\Reservation;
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

    public function test_staff_checkin_status_syncs_to_patient_portal_and_staff_patient_update_works(): void
    {
        $this->schedule->update(['quota' => 5]);
        $patientToken = $this->patient1->createToken('p1')->plainTextToken;
        $staffToken = $this->staff->createToken('staff')->plainTextToken;

        // Bug 1 backend contract: Staff updates patient data
        $this->withToken($staffToken)->putJson("/api/staff/patients/{$this->patient1->id}", [
            'name' => 'Ahmad Fauzi Updated',
            'phone' => '081299998888',
            'status' => 'Aktif',
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'Ahmad Fauzi Updated')
            ->assertJsonPath('data.phone', '081299998888');

        $this->assertDatabaseHas('users', [
            'id' => $this->patient1->id,
            'name' => 'Ahmad Fauzi Updated',
            'phone' => '081299998888',
        ]);

        // Bug 2: Patient creates reservation, Staff changes status to Check-In
        $this->app['auth']->forgetGuards();
        $created = $this->withToken($patientToken)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->schedule->id,
        ])->assertCreated();

        $reservationId = $created->json('data.id');
        $bookingCode = ltrim($created->json('data.booking_code'), '#');

        $this->app['auth']->forgetGuards();
        $this->withToken($staffToken)->patchJson("/api/staff/reservations/{$reservationId}", [
            'status' => 'Check-In',
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'Check-In');

        $this->assertDatabaseHas('reservations', [
            'id' => $reservationId,
            'status' => 'checked_in',
        ]);

        // Patient Portal receives latest checked_in status from both list and ticket endpoints
        $this->app['auth']->forgetGuards();
        $this->withToken($patientToken)->getJson('/api/patient/reservations')
            ->assertOk()
            ->assertJsonPath('data.0.status', 'checked_in');

        $this->withToken($patientToken)->getJson("/api/patient/tickets/{$bookingCode}")
            ->assertOk()
            ->assertJsonPath('data.status', 'checked_in');
    }

    public function test_future_date_reservations_cannot_be_processed_before_appointment_date_and_work_on_visit_date(): void
    {
        $this->schedule->update(['quota' => 5]);
        $tomorrowDate = today()->addDay()->toDateString();
        $tomorrowSchedule = Schedule::create([
            'doctor_id' => $this->doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => $tomorrowDate,
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'room' => 'Ruang 101',
            'quota' => 5,
            'filled' => 0,
            'status' => 'Tersedia',
        ]);

        $token1 = $this->patient1->createToken('p1')->plainTextToken;
        $token2 = $this->patient2->createToken('p2')->plainTextToken;
        $staffToken = $this->staff->createToken('staff')->plainTextToken;

        // Patient 1 books today, Patient 2 books today AND tomorrow
        $resToday1 = $this->withToken($token1)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->schedule->id,
        ])->assertCreated();

        $this->app['auth']->forgetGuards();
        $this->withToken($token2)->postJson('/api/patient/reservations', [
            'schedule_id' => $this->schedule->id,
        ])->assertCreated();

        $resTomorrow = $this->withToken($token2)->postJson('/api/patient/reservations', [
            'schedule_id' => $tomorrowSchedule->id,
        ])->assertCreated();

        $resToday1Id = $resToday1->json('data.id');
        $resTomorrowId = $resTomorrow->json('data.id');

        // Default staff queue only returns today's operational reservations (2 items, NOT tomorrow's)
        $this->app['auth']->forgetGuards();
        $this->withToken($staffToken)->getJson('/api/staff/queue')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.date', today()->toDateString());

        // Staff may inspect tomorrow's queue as read-only information by specifying date
        $this->withToken($staffToken)->getJson("/api/staff/queue?date={$tomorrowDate}")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $resTomorrowId)
            ->assertJsonPath('data.0.date', $tomorrowDate);

        // Today's reservation CAN be called via callNext
        $this->withToken($staffToken)->postJson('/api/staff/queue/call-next', [
            'clinic_id' => $this->clinic->id,
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.id', $resToday1Id)
            ->assertJsonPath('data.status', 'Sedang Dipanggil');

        // Tomorrow's reservation CANNOT be called today via callNext (returns 409)
        $this->withToken($staffToken)->postJson('/api/staff/queue/call-next', [
            'clinic_id' => $this->clinic->id,
            'date' => $tomorrowDate,
        ])
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        // Tomorrow's reservation CANNOT be updated to calling or completed via queue status endpoint today
        $this->withToken($staffToken)->patchJson("/api/staff/queue/{$resTomorrowId}/status", [
            'status' => 'Sedang Dipanggil',
        ])
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        $this->withToken($staffToken)->patchJson("/api/staff/queue/{$resTomorrowId}/status", [
            'status' => 'Selesai',
        ])
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        // Tomorrow's reservation CANNOT be checked-in or completed via staff reservation update today
        $this->withToken($staffToken)->patchJson("/api/staff/reservations/{$resTomorrowId}", [
            'status' => 'Check-In',
        ])
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        $this->withToken($staffToken)->patchJson("/api/staff/reservations/{$resTomorrowId}", [
            'status' => 'Selesai',
        ])
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        // Tomorrow's reservation remains untouched in DB and quota remains intact
        $this->assertDatabaseHas('reservations', [
            'id' => $resTomorrowId,
            'status' => 'confirmed',
            'queue_status' => 'waiting',
        ]);
        $this->assertSame(2, $this->schedule->fresh()->filled);
        $this->assertSame(1, $tomorrowSchedule->fresh()->filled);

        // Staff marks today's Patient 1 reservation as Selesai via Manajemen Reservasi & verifies report accuracy
        $this->withToken($staffToken)->patchJson("/api/staff/reservations/{$resToday1Id}", [
            'status' => 'Selesai',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'Selesai')
            ->assertJsonPath('data.queue_status', 'Selesai');

        $this->withToken($staffToken)->getJson('/api/staff/reports?period=7d')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.summary.total_reservations', 2)
            ->assertJsonPath('data.summary.completed_reservations', 1)
            ->assertJsonPath('data.summary.active_reservations', 1)
            ->assertJsonPath('data.summary.canceled_reservations', 0)
            ->assertJsonPath('data.top_clinics.0.name', 'Poli Umum')
            ->assertJsonPath('data.top_clinics.0.visits', 2)
            ->assertJsonPath('data.top_clinics.0.percentage', 100)
            ->assertJsonPath('data.clinic_queue_stats.0.total', 2)
            ->assertJsonPath('data.clinic_queue_stats.0.completed', 1);

        // When tomorrow arrives, tomorrow's reservation CAN be called and completed normally
        $this->travel(1)->days();

        $this->withToken($staffToken)->postJson('/api/staff/queue/call-next', [
            'clinic_id' => $this->clinic->id,
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.id', $resTomorrowId)
            ->assertJsonPath('data.status', 'Sedang Dipanggil');

        $this->withToken($staffToken)->patchJson("/api/staff/queue/{$resTomorrowId}/status", [
            'status' => 'Selesai',
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'Selesai');

        $this->assertDatabaseHas('reservations', [
            'id' => $resTomorrowId,
            'status' => 'completed',
            'queue_status' => 'completed',
        ]);
    }

    public function test_dashboard_and_reports_enforce_exclusive_statuses_exclude_cancelled_and_group_month_trend(): void
    {
        $this->schedule->update(['quota' => 10]);
        $todayDate = today()->toDateString();
        $staffToken = $this->staff->createToken('staff')->plainTextToken;

        // 1. Active reservation today (confirmed + waiting)
        Reservation::create([
            'user_id' => $this->patient1->id,
            'clinic_id' => $this->clinic->id,
            'doctor_id' => $this->doctor->id,
            'schedule_id' => $this->schedule->id,
            'booking_code' => 'MF-ACT001',
            'queue_number' => 'U-001',
            'appointment_date' => $todayDate,
            'session_label' => 'Sesi Pagi',
            'time_slot' => '08:00 - 12:00 WIB',
            'status' => 'confirmed',
            'queue_status' => 'waiting',
            'fee' => 85000,
            'patient_name' => $this->patient1->name,
            'mrn' => $this->patient1->mrn,
        ]);

        // 2. Completed via status only (status=completed, queue_status=examining)
        Reservation::create([
            'user_id' => $this->patient2->id,
            'clinic_id' => $this->clinic->id,
            'doctor_id' => $this->doctor->id,
            'schedule_id' => $this->schedule->id,
            'booking_code' => 'MF-CMP002',
            'queue_number' => 'U-002',
            'appointment_date' => $todayDate,
            'session_label' => 'Sesi Pagi',
            'time_slot' => '08:00 - 12:00 WIB',
            'status' => 'completed',
            'queue_status' => 'examining',
            'fee' => 85000,
            'patient_name' => $this->patient2->name,
            'mrn' => $this->patient2->mrn,
        ]);

        // 3. Cancelled reservation today (must be excluded from today_reservations & weekly_visits)
        Reservation::create([
            'user_id' => $this->patient1->id,
            'clinic_id' => $this->clinic->id,
            'doctor_id' => $this->doctor->id,
            'schedule_id' => $this->schedule->id,
            'booking_code' => 'MF-CAN003',
            'queue_number' => 'U-003',
            'appointment_date' => $todayDate,
            'session_label' => 'Sesi Pagi',
            'time_slot' => '08:00 - 12:00 WIB',
            'status' => 'cancelled',
            'queue_status' => 'cancelled',
            'fee' => 85000,
            'patient_name' => $this->patient1->name,
            'mrn' => $this->patient1->mrn,
        ]);

        // 4. Conflicting status=completed + queue_status=cancelled -> cancelled takes priority (no double count)
        Reservation::create([
            'user_id' => $this->patient2->id,
            'clinic_id' => $this->clinic->id,
            'doctor_id' => $this->doctor->id,
            'schedule_id' => $this->schedule->id,
            'booking_code' => 'MF-CNF004',
            'queue_number' => 'U-004',
            'appointment_date' => $todayDate,
            'session_label' => 'Sesi Pagi',
            'time_slot' => '08:00 - 12:00 WIB',
            'status' => 'completed',
            'queue_status' => 'cancelled',
            'fee' => 85000,
            'patient_name' => $this->patient2->name,
            'mrn' => $this->patient2->mrn,
        ]);

        // Dashboard checks
        $dashboardResponse = $this->withToken($staffToken)->getJson('/api/staff/dashboard')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.metrics.today_reservations', 2)
            ->assertJsonPath('data.queue_summary.completed_count', 1)
            ->assertJsonPath('data.weekly_visits.6.date', $todayDate)
            ->assertJsonPath('data.weekly_visits.6.visits', 2)
            ->assertJsonPath('data.weekly_visits.6.completed', 1)
            ->assertJsonPath('data.recent_reservations.0.appointment_date', $todayDate);

        $this->assertCount(7, $dashboardResponse->json('data.weekly_visits'));

        // Reports 7d: 4 total = 1 active + 1 completed + 2 canceled (mutually exclusive)
        $this->withToken($staffToken)->getJson('/api/staff/reports?period=7d')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.summary.total_reservations', 4)
            ->assertJsonPath('data.summary.completed_reservations', 1)
            ->assertJsonPath('data.summary.canceled_reservations', 2)
            ->assertJsonPath('data.summary.active_reservations', 1);

        // Reports 30d
        $report30d = $this->withToken($staffToken)->getJson('/api/staff/reports?period=30d')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.summary.total_reservations', 4);
        $this->assertLessThanOrEqual(5, count($report30d->json('data.daily_trend')));

        // Reports month: grouped into at most 5 weekly buckets
        $reportMonth = $this->withToken($staffToken)->getJson('/api/staff/reports?period=month')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.summary.total_reservations', 4)
            ->assertJsonPath('data.daily_trend.0.label', 'Mg 1');

        $this->assertLessThanOrEqual(5, count($reportMonth->json('data.daily_trend')));
        $this->assertGreaterThanOrEqual(4, count($reportMonth->json('data.daily_trend')));
    }

    public function test_staff_queue_validates_date_format_and_rejects_past_date_operations_while_allowing_history_read(): void
    {
        $yesterdayDate = today()->subDay()->toDateString();
        $yesterdaySchedule = Schedule::create([
            'doctor_id' => $this->doctor->id,
            'clinic_id' => $this->clinic->id,
            'date' => $yesterdayDate,
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'room' => 'Ruang 101',
            'quota' => 5,
            'filled' => 1,
            'status' => 'Tersedia',
        ]);

        $pastReservation = Reservation::create([
            'user_id' => $this->patient1->id,
            'clinic_id' => $this->clinic->id,
            'doctor_id' => $this->doctor->id,
            'schedule_id' => $yesterdaySchedule->id,
            'booking_code' => 'MF-PAST01',
            'queue_number' => 'U-001',
            'appointment_date' => $yesterdayDate,
            'session_label' => 'Sesi Pagi',
            'time_slot' => '08:00 - 12:00 WIB',
            'status' => 'confirmed',
            'queue_status' => 'waiting',
            'fee' => 85000,
            'patient_name' => $this->patient1->name,
            'mrn' => $this->patient1->mrn,
        ]);

        $staffToken = $this->staff->createToken('staff')->plainTextToken;

        // Invalid date format returns 422 JSON envelope on staffIndex and callNext
        $this->withToken($staffToken)->getJson('/api/staff/queue?date=14-12-2026')
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['success', 'message', 'errors' => ['date']]);

        $this->withToken($staffToken)->postJson('/api/staff/queue/call-next', [
            'clinic_id' => $this->clinic->id,
            'date' => 'not-a-date',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['success', 'message', 'errors' => ['date']]);

        // Historical read on past date still works in staffIndex
        $this->withToken($staffToken)->getJson("/api/staff/queue?date={$yesterdayDate}")
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $pastReservation->id)
            ->assertJsonPath('data.0.date', $yesterdayDate);

        // Past date operational actions are rejected with 409 JSON envelope
        $this->withToken($staffToken)->postJson('/api/staff/queue/call-next', [
            'clinic_id' => $this->clinic->id,
            'date' => $yesterdayDate,
        ])
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        $this->withToken($staffToken)->patchJson("/api/staff/queue/{$pastReservation->id}/status", [
            'status' => 'Sedang Dipanggil',
        ])
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('reservations', [
            'id' => $pastReservation->id,
            'status' => 'confirmed',
            'queue_status' => 'waiting',
        ]);

        // date=ALL falls back to today cleanly
        $this->withToken($staffToken)->getJson('/api/staff/queue?date=ALL')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(0, 'data');
    }
}
