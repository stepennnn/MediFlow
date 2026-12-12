<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\User;
use App\Models\Clinic;
use App\Models\Doctor;

class Reservation extends Model
{
    protected $fillable = [
        'user_id',
        'clinic_id',
        'doctor_id',
        'booking_code',
        'queue_number',
        'appointment_date',
        'session_label',
        'time_slot',
        'status',
        'queue_status',
        'fee',
        'patient_name',
        'mrn',
    ];

    protected function casts(): array
    {
        return [
            'appointment_date' => 'date',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function clinic()
    {
        return $this->belongsTo(Clinic::class);
    }

    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }
}