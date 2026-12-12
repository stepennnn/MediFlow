<?php 

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class PatientAuthController extends Controller
{
    public function register(Request $request)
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
        ]);

        return response()->json([
            'message' => 'Registrasi pasien berhasil.',
            'user' => $patient,
        ], 201);
    }


public function login(Request $request)
{
    $credentials = $request->validate([
        'email' => ['required', 'email'],
        'password' => ['required', 'string'],
    ]);

    $patient = User::where('email', $credentials['email'])
        ->where('role', 'pasien')
        ->first();

    if (!$patient || !Hash::check($credentials['password'], $patient->password)) {
        return response()->json([
            'message' => 'Email atau password salah.',
        ], 401);
    }

    $token = $patient->createToken('patient-token')->plainTextToken;

    return response()->json([
        'message' => 'Login berhasil.',
        'user' => $patient,
        'token' => $token,
    ]);
}

    public function logout(Request $request)
{
    $request->user()->currentAccessToken()->delete();

    return response()->json([
        'message' => 'Logout berhasil.',
    ]);
}

    public function profile(Request $request)
{
    return response()->json([
        'user' => $request->user(),
    ]);
}

    public function updateProfile(Request $request)
{
    $patient = $request->user();

    $validated = $request->validate([
        'name' => ['sometimes', 'required', 'string', 'max:255'],
        'phone' => ['sometimes', 'required', 'string', 'max:20'],
        'birth_date' => ['sometimes', 'required', 'date', 'before:today'],
        'gender' => ['sometimes', 'required', 'string', 'max:30'],
        'address' => ['sometimes', 'required', 'string', 'max:1000'],
    ]);

    $patient->update($validated);

    return response()->json([
        'message' => 'Profil berhasil diperbarui.',
        'user' => $patient,
    ]);
}

}
