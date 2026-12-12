<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Schedule extends Model
{
    protected $fillable = [
        'doctor_id',
        'clinic_id',
        'date',
        'session_name',
        'start_time',
        'end_time',
        'room',
        'quota',
        'filled',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'quota' => 'integer',
            'filled' => 'integer',
        ];
    }

    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class);
    }

    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }
}
