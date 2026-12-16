<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class PatientAuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', Password::min(8)],
            'phone' => ['required', 'string', 'max:20'],
            'birth_date' => ['required', 'date', 'before:today'],
            'gender' => ['required', 'string', 'max:30'],
            'address' => ['required', 'string', 'max:1000'],
        ]);

        $patient = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'phone' => $validated['phone'],
            'birth_date' => $validated['birth_date'],
            'gender' => $validated['gender'],
            'address' => $validated['address'],
            'role' => 'pasien',
            'status' => 'Aktif',
        ]);

        return $this->successResponse(
            ['user' => $patient],
            'Registrasi pasien berhasil.',
            201
        );
    }

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $patient = User::where('email', $credentials['email'])
            ->where('role', 'pasien')
            ->first();

        if (! $patient || ! Hash::check($credentials['password'], $patient->password)) {
            return $this->errorResponse('Email atau password salah.', 401);
        }

        if ($patient->status !== 'Aktif') {
            return $this->errorResponse('Akun pasien Anda sedang tidak aktif. Hubungi petugas klinik.', 403);
        }

        $token = $patient->createToken('patient-token')->plainTextToken;

        return $this->successResponse(
            [
                'user' => $patient,
                'token' => $token,
            ],
            'Login pasien berhasil.'
        );
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return $this->successResponse(null, 'Logout pasien berhasil.');
    }

    public function profile(Request $request): JsonResponse
    {
        return $this->successResponse(
            ['user' => $request->user()],
            'Profil pasien berhasil diambil.'
        );
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $patient = $request->user();

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($patient->id),
            ],
            'phone' => ['sometimes', 'required', 'string', 'max:20'],
            'birth_date' => ['sometimes', 'required', 'date', 'before:today'],
            'gender' => ['sometimes', 'required', 'string', 'max:30'],
            'address' => ['sometimes', 'required', 'string', 'max:1000'],
        ], [
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Alamat email sudah digunakan oleh akun lain.',
        ]);

        $patient->update($validated);

        return $this->successResponse(
            ['user' => $patient->fresh()],
            'Profil pasien berhasil diperbarui.'
        );
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $patient = $request->user();

        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'new_password' => ['required', 'string', 'confirmed', Password::min(8)],
        ], [
            'current_password.required' => 'Kata sandi saat ini wajib diisi.',
            'new_password.required' => 'Kata sandi baru wajib diisi.',
            'new_password.confirmed' => 'Konfirmasi kata sandi baru tidak sesuai.',
            'new_password.min' => 'Kata sandi baru minimal 8 karakter.',
        ]);

        if (! Hash::check($validated['current_password'], $patient->password)) {
            return $this->errorResponse(
                'Kata sandi saat ini tidak sesuai.',
                422,
                ['current_password' => ['Kata sandi saat ini tidak sesuai.']]
            );
        }

        $patient->password = $validated['new_password'];
        $patient->save();

        return $this->successResponse(null, 'Kata sandi pasien berhasil diperbarui.');
    }
}
