<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Clinic;
use App\Models\Reservation;

class Doctor extends Model
{
    protected $fillable = [
        'doctor_code',
        'clinic_id',
        'name',
        'specialty',
        'room',
        'schedule_days',
        'schedule_hours',
        'total_quota',
        'fee',
        'experience',
        'sip_number',
    ];

    public function clinic()
{
    return $this->belongsTo(Clinic::class);
}

    protected function casts(): array
{
    return [
        'sessions' => 'array',
    ];
}

    public function reservations()
{
    return $this->hasMany(Reservation::class);
}
}
