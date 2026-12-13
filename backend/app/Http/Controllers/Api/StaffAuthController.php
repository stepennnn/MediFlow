<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class StaffAuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $identifier = $request->input('identifier', $request->input('email'));
        $request->merge(['identifier' => $identifier]);

        $credentials = $request->validate([
            'identifier' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $staff = User::where('email', $credentials['identifier'])
            ->where('role', 'petugas')
            ->first();

        if (! $staff || ! Hash::check($credentials['password'], $staff->password)) {
            return $this->errorResponse('Email atau password petugas salah.', 401);
        }

        if ($staff->status !== 'Aktif') {
            return $this->errorResponse('Akun petugas Anda sedang tidak aktif.', 403);
        }

        $token = $staff->createToken('staff-token')->plainTextToken;

        return $this->successResponse(
            [
                'user' => $staff,
                'token' => $token,
            ],
            'Login petugas berhasil.'
        );
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return $this->successResponse(null, 'Logout petugas berhasil.');
    }
}
