<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class StaffAuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
    'identifier' => ['required', 'email'],
    'password' => ['required', 'string'],
]);

$staff = User::where('email', $credentials['identifier'])
    ->where('role', 'petugas')
    ->first();

        if (!$staff || !Hash::check($credentials['password'], $staff->password)) {
            return response()->json([
                'message' => 'Email atau password salah.',
            ], 401);
        }

        $token = $staff->createToken('staff-token')->plainTextToken;

        return response()->json([
            'message' => 'Login petugas berhasil.',
            'user' => $staff,
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout petugas berhasil.',
        ]);
    }
}
