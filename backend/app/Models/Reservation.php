<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use InvalidArgumentException;

#[Fillable([
    'user_id',
    'clinic_id',
    'doctor_id',
    'schedule_id',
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
])]
class Reservation extends Model
{
    protected static function booted(): void
    {
        static::saving(function (Reservation $reservation): void {
            if (! $reservation->schedule_id) {
                throw new InvalidArgumentException('Reservasi wajib terhubung dengan jadwal praktik (schedule_id).');
            }

            $schedule = Schedule::find($reservation->schedule_id);
            if (! $schedule) {
                throw new InvalidArgumentException('Jadwal praktik yang dipilih tidak ditemukan.');
            }

            if ((int) $schedule->doctor_id !== (int) $reservation->doctor_id) {
                throw new InvalidArgumentException('Jadwal praktik tidak sesuai dengan dokter yang dipilih.');
            }

            if ((int) $schedule->clinic_id !== (int) $reservation->clinic_id) {
                throw new InvalidArgumentException('Jadwal praktik tidak sesuai dengan poliklinik yang dipilih.');
            }
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'appointment_date' => 'date:Y-m-d',
            'fee' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<Clinic, $this>
     */
    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }

    /**
     * @return BelongsTo<Doctor, $this>
     */
    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class);
    }

    /**
     * @return BelongsTo<Schedule, $this>
     */
    public function schedule(): BelongsTo
    {
        return $this->belongsTo(Schedule::class);
    }
}
