<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthAndSecurityApiTest extends TestCase
{
    use RefreshDatabase;

    private User $patient;

    private User $staff;

    protected function setUp(): void
    {
        parent::setUp();

        $this->patient = User::create([
            'name' => 'Ahmad Fauzi',
            'email' => 'pasien@mediflow.id',
            'password' => 'password123',
            'role' => 'pasien',
            'phone' => '0812-3456-7890',
            'birth_date' => '1990-04-18',
            'gender' => 'Laki-laki',
            'address' => 'Jl. Merdeka No. 45',
            'status' => 'Aktif',
        ]);

        $this->staff = User::create([
            'name' => 'Rina Kusuma',
            'email' => 'admin@mediflow.id',
            'password' => 'password123',
            'role' => 'petugas',
            'status' => 'Aktif',
        ]);
    }

    public function test_patient_can_register_login_view_profile_and_logout(): void
    {
        $register = $this->postJson('/api/patient/register', [
            'name' => 'Pasien Baru',
            'email' => 'baru@mediflow.id',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'phone' => '0812-9999-0000',
            'birth_date' => '1995-05-10',
            'gender' => 'Perempuan',
            'address' => 'Jl. Braga No. 1',
        ]);

        $register
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.email', 'baru@mediflow.id')
            ->assertJsonMissingPath('data.user.password');

        $login = $this->postJson('/api/patient/login', [
            'email' => 'baru@mediflow.id',
            'password' => 'password123',
        ]);

        $login
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['success', 'message', 'data' => ['user', 'token']]);

        $token = $login->json('data.token');

        $this->withToken($token)
            ->getJson('/api/patient/profile')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.email', 'baru@mediflow.id');

        $this->withToken($token)
            ->postJson('/api/patient/logout')
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_staff_can_login_and_access_protected_staff_endpoints(): void
    {
        $login = $this->postJson('/api/staff/login', [
            'identifier' => 'admin@mediflow.id',
            'password' => 'password123',
        ]);

        $login
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.role', 'petugas')
            ->assertJsonMissingPath('data.user.password');

        $token = $login->json('data.token');

        $this->withToken($token)
            ->getJson('/api/staff/dashboard')
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->withToken($token)
            ->getJson('/api/staff/services')
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->withToken($token)
            ->postJson('/api/staff/logout')
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_login_with_wrong_credentials_returns_401_envelope(): void
    {
        $this->postJson('/api/patient/login', [
            'email' => 'pasien@mediflow.id',
            'password' => 'salah-password',
        ])
            ->assertStatus(401)
            ->assertJsonPath('success', false);

        $this->postJson('/api/staff/login', [
            'identifier' => 'admin@mediflow.id',
            'password' => 'salah-password',
        ])
            ->assertStatus(401)
            ->assertJsonPath('success', false);
    }

    public function test_unauthenticated_requests_return_401_envelope(): void
    {
        $this->getJson('/api/staff/dashboard')
            ->assertStatus(401)
            ->assertJsonPath('success', false);

        $this->getJson('/api/user')->assertUnauthorized();

        $this->getJson('/api/staff/doctors')
            ->assertStatus(401)
            ->assertJsonPath('success', false);

        $this->getJson('/api/patient/profile')
            ->assertStatus(401)
            ->assertJsonPath('success', false);
    }

    public function test_authenticated_user_endpoint_returns_the_current_user_without_password(): void
    {
        $token = $this->patient->createToken('user-endpoint-token')->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('id', $this->patient->id)
            ->assertJsonPath('email', $this->patient->email)
            ->assertJsonMissingPath('password');
    }

    public function test_role_isolation_blocks_cross_role_access_with_403(): void
    {
        $patientToken = $this->patient->createToken('patient-token')->plainTextToken;
        $staffToken = $this->staff->createToken('staff-token')->plainTextToken;

        // Patient cannot access staff endpoints
        foreach (['/api/staff/dashboard', '/api/staff/services', '/api/staff/doctors', '/api/staff/schedules', '/api/staff/reports'] as $url) {
            $this->withToken($patientToken)
                ->getJson($url)
                ->assertStatus(403)
                ->assertJsonPath('success', false);
        }

        // Staff cannot access patient-only endpoints
        $this->app['auth']->forgetGuards();
        $this->withToken($staffToken)
            ->getJson('/api/patient/reservations')
            ->assertStatus(403)
            ->assertJsonPath('success', false);
    }

    public function test_patient_can_update_password_and_wrong_current_password_is_rejected(): void
    {
        $token = $this->patient->createToken('patient-pw')->plainTextToken;

        // Wrong current password -> 422
        $this->withToken($token)
            ->putJson('/api/patient/password', [
                'current_password' => 'salah123',
                'new_password' => 'newpass123',
                'new_password_confirmation' => 'newpass123',
            ])
            ->assertUnprocessable()
            ->assertJsonPath('success', false)
            ->assertJsonValidationErrors(['current_password']);

        // Valid change password -> 200 and no password returned
        $this->withToken($token)
            ->putJson('/api/patient/password', [
                'current_password' => 'password123',
                'new_password' => 'newpass123',
                'new_password_confirmation' => 'newpass123',
            ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data', null);

        // Login with new password succeeds
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/patient/login', [
            'email' => $this->patient->email,
            'password' => 'newpass123',
        ])
            ->assertOk()
            ->assertJsonPath('success', true);
    }
}
