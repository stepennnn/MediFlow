<?php

namespace Tests\Feature\Api;

use App\Models\Clinic;
use App\Models\Doctor;
use App\Models\Reservation;
use App\Models\Schedule;
use App\Models\User;
use Carbon\Carbon;
use Database\Seeders\ClinicSeeder;
use Database\Seeders\DoctorSeeder;
use Database\Seeders\ScheduleSeeder;
use Database\Seeders\UserSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuditFixesApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_patient_can_update_email_uniquely_and_login_with_new_email(): void
    {
        $patient1 = User::create([
            'name' => 'Pasien Satu',
            'email' => 'pasien1@mediflow.id',
            'password' => 'password123',
            'role' => 'pasien',
            'phone' => '081200000001',
            'birth_date' => '1995-01-10',
            'gender' => 'Laki-laki',
            'address' => 'Bandung',
            'status' => 'Aktif',
        ]);

        User::create([
            'name' => 'Pasien Dua',
            'email' => 'pasien2@mediflow.id',
            'password' => 'password123',
            'role' => 'pasien',
            'status' => 'Aktif',
        ]);

        $token = $patient1->createToken('p1')->plainTextToken;

        // Duplicate email rejected with 422
        $this->withToken($token)->putJson('/api/patient/profile', [
            'email' => 'pasien2@mediflow.id',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['success', 'message', 'errors' => ['email']]);

        // Valid new email persists and hides password
        $response = $this->withToken($token)->putJson('/api/patient/profile', [
            'name' => 'Pasien Satu Baru',
            'email' => 'pasien1.baru@mediflow.id',
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.email', 'pasien1.baru@mediflow.id');

        $this->assertArrayNotHasKey('password', $response->json('data.user'));

        // Subsequent login with new email succeeds
        $this->postJson('/api/patient/login', [
            'email' => 'pasien1.baru@mediflow.id',
            'password' => 'password123',
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.email', 'pasien1.baru@mediflow.id');
    }

    public function test_schedule_store_and_update_validate_doctor_clinic_relationship(): void
    {
        $staff = User::create([
            'name' => 'Petugas',
            'email' => 'staff@mediflow.id',
            'password' => 'password123',
            'role' => 'petugas',
            'status' => 'Aktif',
        ]);

        $clinicA = Clinic::create([
            'clinic_code' => 'POLI-UMUM',
            'name' => 'Poli Umum',
            'fee' => 85000,
            'daily_quota' => 30,
            'status' => 'Aktif',
        ]);

        $clinicB = Clinic::create([
            'clinic_code' => 'POLI-GIGI',
            'name' => 'Poli Gigi',
            'fee' => 120000,
            'daily_quota' => 20,
            'status' => 'Aktif',
        ]);

        $doctorA = Doctor::create([
            'doctor_code' => 'DOK-A',
            'clinic_id' => $clinicA->id,
            'name' => 'dr. Dokter Umum',
            'specialty' => 'Dokter Umum',
            'status' => 'Aktif',
        ]);

        $token = $staff->createToken('staff')->plainTextToken;
        $date = today()->addDays(2)->toDateString();

        // Mismatched doctor-clinic on store -> 422
        $this->withToken($token)->postJson('/api/staff/schedules', [
            'doctor_id' => $doctorA->id,
            'clinic_id' => $clinicB->id,
            'date' => $date,
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00',
            'end_time' => '11:00',
            'quota' => 10,
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['errors' => ['clinic_id']]);

        // Non-existent doctor/clinic ID -> 422
        $this->withToken($token)->postJson('/api/staff/schedules', [
            'doctor_id' => 999999,
            'clinic_id' => 999999,
            'date' => $date,
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00',
            'end_time' => '11:00',
            'quota' => 10,
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false);

        // Valid doctor-clinic relation -> 201
        $created = $this->withToken($token)->postJson('/api/staff/schedules', [
            'doctor_id' => $doctorA->id,
            'clinic_id' => $clinicA->id,
            'date' => $date,
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00',
            'end_time' => '11:00',
            'quota' => 10,
        ])->assertCreated();

        $scheduleId = $created->json('data.id');

        // Updating schedule to mismatched clinic -> 422
        $this->withToken($token)->putJson("/api/staff/schedules/{$scheduleId}", [
            'clinic_id' => $clinicB->id,
        ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['errors' => ['clinic_id']]);
    }

    public function test_queue_numbers_are_unique_across_different_schedules_on_same_clinic_and_date(): void
    {
        $clinic = Clinic::create([
            'clinic_code' => 'POLI-UMUM',
            'name' => 'Poli Umum',
            'fee' => 85000,
            'daily_quota' => 40,
            'status' => 'Aktif',
        ]);

        $doctor = Doctor::create([
            'doctor_code' => 'DOK-U1',
            'clinic_id' => $clinic->id,
            'name' => 'dr. Umum',
            'specialty' => 'Dokter Umum',
            'status' => 'Aktif',
        ]);

        $date = today()->toDateString();
        $morning = Schedule::create([
            'doctor_id' => $doctor->id,
            'clinic_id' => $clinic->id,
            'date' => $date,
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00:00',
            'end_time' => '11:00:00',
            'quota' => 5,
            'filled' => 0,
            'status' => 'Tersedia',
        ]);

        $afternoon = Schedule::create([
            'doctor_id' => $doctor->id,
            'clinic_id' => $clinic->id,
            'date' => $date,
            'session_name' => 'Sesi Sore',
            'start_time' => '14:00:00',
            'end_time' => '17:00:00',
            'quota' => 5,
            'filled' => 0,
            'status' => 'Tersedia',
        ]);

        $p1 = User::create([
            'name' => 'P1',
            'email' => 'q1@mediflow.id',
            'password' => 'password123',
            'role' => 'pasien',
            'status' => 'Aktif',
        ]);
        $p2 = User::create([
            'name' => 'P2',
            'email' => 'q2@mediflow.id',
            'password' => 'password123',
            'role' => 'pasien',
            'status' => 'Aktif',
        ]);

        $res1 = $this->withToken($p1->createToken('p1')->plainTextToken)
            ->postJson('/api/patient/reservations', ['schedule_id' => $morning->id])
            ->assertCreated();

        $this->app['auth']->forgetGuards();
        $res2 = $this->withToken($p2->createToken('p2')->plainTextToken)
            ->postJson('/api/patient/reservations', ['schedule_id' => $afternoon->id])
            ->assertCreated();

        $this->assertSame('U-001', $res1->json('data.queue_number'));
        $this->assertSame('U-002', $res2->json('data.queue_number'));

        // Unique DB constraint blocks duplicate (clinic_id, appointment_date, queue_number)
        $this->expectException(QueryException::class);
        Reservation::create([
            'user_id' => $p2->id,
            'clinic_id' => $clinic->id,
            'doctor_id' => $doctor->id,
            'schedule_id' => $afternoon->id,
            'booking_code' => 'MF-DUP001',
            'queue_number' => 'U-001',
            'appointment_date' => $date,
            'session_label' => 'Sesi Sore',
            'time_slot' => '14:00 - 17:00 WIB',
            'status' => 'confirmed',
            'queue_status' => 'waiting',
            'fee' => 85000,
            'patient_name' => 'P2',
        ]);
    }

    public function test_demo_user_seeder_does_not_seed_accounts_in_production(): void
    {
        $this->app->detectEnvironment(fn () => 'production');
        (new UserSeeder)->run();

        $this->assertSame(0, User::count());
    }

    public function test_schedule_seeder_generates_relative_non_past_dates(): void
    {
        (new ClinicSeeder)->run();
        (new DoctorSeeder)->run();
        (new ScheduleSeeder)->run();

        $todayJakarta = Carbon::now('Asia/Jakarta')->toDateString();
        $this->assertGreaterThan(0, Schedule::count());
        $this->assertSame(0, Schedule::whereDate('date', '<', $todayJakarta)->count());
    }

    public function test_report_separates_active_completed_cancelled_and_skipped_exclusively(): void
    {
        $staff = User::create([
            'name' => 'Staff',
            'email' => 'repstaff@mediflow.id',
            'password' => 'password123',
            'role' => 'petugas',
            'status' => 'Aktif',
        ]);
        $patient = User::create([
            'name' => 'Patient',
            'email' => 'reppat@mediflow.id',
            'password' => 'password123',
            'role' => 'pasien',
            'status' => 'Aktif',
        ]);
        $clinic = Clinic::create([
            'clinic_code' => 'POLI-UMUM',
            'name' => 'Poli Umum',
            'fee' => 85000,
            'daily_quota' => 30,
            'status' => 'Aktif',
        ]);
        $doctor = Doctor::create([
            'doctor_code' => 'DOK-R1',
            'clinic_id' => $clinic->id,
            'name' => 'dr. Report',
            'specialty' => 'Dokter Umum',
            'status' => 'Aktif',
        ]);
        $today = today()->toDateString();
        $schedule = Schedule::create([
            'doctor_id' => $doctor->id,
            'clinic_id' => $clinic->id,
            'date' => $today,
            'session_name' => 'Sesi Pagi',
            'start_time' => '08:00:00',
            'end_time' => '12:00:00',
            'quota' => 10,
            'filled' => 3,
            'status' => 'Tersedia',
        ]);

        $cases = [
            ['code' => 'MF-R1', 'queue' => 'U-001', 'status' => 'confirmed', 'qstatus' => 'waiting'],
            ['code' => 'MF-R2', 'queue' => 'U-002', 'status' => 'completed', 'qstatus' => 'completed'],
            ['code' => 'MF-R3', 'queue' => 'U-003', 'status' => 'cancelled', 'qstatus' => 'cancelled'],
            ['code' => 'MF-R4', 'queue' => 'U-004', 'status' => 'checked_in', 'qstatus' => 'skipped'],
        ];

        foreach ($cases as $c) {
            Reservation::create([
                'user_id' => $patient->id,
                'clinic_id' => $clinic->id,
                'doctor_id' => $doctor->id,
                'schedule_id' => $schedule->id,
                'booking_code' => $c['code'],
                'queue_number' => $c['queue'],
                'appointment_date' => $today,
                'session_label' => 'Sesi Pagi',
                'time_slot' => '08:00 - 12:00 WIB',
                'status' => $c['status'],
                'queue_status' => $c['qstatus'],
                'fee' => 85000,
                'patient_name' => $patient->name,
            ]);
        }

        $this->withToken($staff->createToken('staff')->plainTextToken)
            ->getJson('/api/staff/reports?period=7d')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.summary.total_reservations', 4)
            ->assertJsonPath('data.summary.active_reservations', 1)
            ->assertJsonPath('data.summary.completed_reservations', 1)
            ->assertJsonPath('data.summary.canceled_reservations', 1)
            ->assertJsonPath('data.summary.skipped_reservations', 1)
            ->assertJsonPath('data.clinic_queue_stats.0.canceled', 1)
            ->assertJsonPath('data.clinic_queue_stats.0.skipped', 1)
            ->assertJsonPath('data.clinic_queue_stats.0.skipped_or_canceled', 2);
    }
}
