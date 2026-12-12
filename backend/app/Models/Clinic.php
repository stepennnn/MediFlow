<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Doctor;
use App\Models\Reservation;

class Clinic extends Model
{
    protected $fillable = [
        'clinic_code',
        'name',
        'short_description',
        'room',
        'fee',
        'daily_quota',
        'status',
    ];

    public function doctors()
{
    return $this->hasMany(Doctor::class);
}

    public function reservations()
{
    return $this->hasMany(Reservation::class);
}
}