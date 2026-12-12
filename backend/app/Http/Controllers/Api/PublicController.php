<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Clinic;
use App\Models\Doctor;

class PublicController extends Controller
{
    public function clinics()
    {
        $clinics = Clinic::with('doctors')->get();

        return response()->json([
            'clinics' => $clinics,
        ]);
    }

    public function doctors()
    {
        $doctors = Doctor::with('clinic')->get();

        return response()->json([
            'doctors' => $doctors,
        ]);
    }
}
