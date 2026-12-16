<?php

namespace App\Http\Requests\Staff;

use App\Models\Doctor;
use App\Models\Schedule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $merged = [];

        if (! $this->has('doctor_id') && $this->has('doctorId')) {
            $merged['doctor_id'] = $this->input('doctorId');
        }

        if (! $this->has('clinic_id') && $this->has('serviceId')) {
            $merged['clinic_id'] = $this->input('serviceId');
        }

        if (! $this->has('session_name') && $this->has('sessionName')) {
            $merged['session_name'] = $this->input('sessionName');
        }

        $startTime = $this->input('start_time', $this->input('startTime'));
        if (is_string($startTime) && preg_match('/^\d{2}:\d{2}$/', $startTime)) {
            $merged['start_time'] = $startTime.':00';
        } elseif (! $this->has('start_time') && $this->has('startTime')) {
            $merged['start_time'] = $startTime;
        }

        $endTime = $this->input('end_time', $this->input('endTime'));
        if (is_string($endTime) && preg_match('/^\d{2}:\d{2}$/', $endTime)) {
            $merged['end_time'] = $endTime.':00';
        } elseif (! $this->has('end_time') && $this->has('endTime')) {
            $merged['end_time'] = $endTime;
        }

        if ($merged !== []) {
            $this->merge($merged);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'doctor_id' => ['sometimes', 'required', 'integer', 'exists:doctors,id'],
            'clinic_id' => ['sometimes', 'required', 'integer', 'exists:clinics,id'],
            'date' => ['sometimes', 'required', 'date_format:Y-m-d'],
            'session_name' => ['sometimes', 'required', 'string', 'max:100'],
            'start_time' => ['sometimes', 'required', 'date_format:H:i:s'],
            'end_time' => ['sometimes', 'required', 'date_format:H:i:s'],
            'room' => ['sometimes', 'nullable', 'string', 'max:100'],
            'quota' => ['sometimes', 'required', 'integer', 'min:1'],
            'filled' => ['prohibited'],
            'status' => [
                'sometimes',
                'string',
                Rule::in(['Tersedia', 'Hampir Penuh', 'Penuh', 'Selesai', 'Libur', 'Tutup']),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'filled.prohibited' => 'Jumlah kuota terisi dikelola otomatis oleh sistem reservasi dan tidak dapat diubah secara manual.',
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                /** @var Schedule|null $schedule */
                $schedule = $this->route('schedule');
                if (! $schedule instanceof Schedule) {
                    return;
                }

                $quota = $this->has('quota') ? $this->integer('quota') : (int) $schedule->quota;
                $activeReservations = $schedule->reservations()
                    ->whereNotIn('status', ['cancelled', 'canceled'])
                    ->count();
                $minimumRequiredQuota = max($activeReservations, (int) $schedule->filled);

                if ($quota < $minimumRequiredQuota) {
                    $validator->errors()->add('quota', 'Kuota maksimal tidak boleh lebih kecil dari jumlah reservasi aktif.');

                    return;
                }

                $doctorId = $this->has('doctor_id') ? $this->integer('doctor_id') : $schedule->doctor_id;
                $clinicId = $this->has('clinic_id') ? $this->integer('clinic_id') : $schedule->clinic_id;
                $isChangingOwner = ($this->has('doctor_id') && $doctorId !== (int) $schedule->doctor_id)
                    || ($this->has('clinic_id') && $clinicId !== (int) $schedule->clinic_id);

                if (! ($isChangingOwner && $schedule->reservations()->exists())) {
                    $doctor = Doctor::find($doctorId);
                    if ($doctor && (int) $doctor->clinic_id !== (int) $clinicId) {
                        $validator->errors()->add(
                            'clinic_id',
                            'Dokter yang dipilih tidak terdaftar pada poliklinik tersebut.'
                        );

                        return;
                    }
                }

                $date = $this->has('date')
                    ? (string) $this->input('date')
                    : $schedule->date->format('Y-m-d');
                $startTime = $this->has('start_time')
                    ? (string) $this->input('start_time')
                    : (string) $schedule->start_time;
                $endTime = $this->has('end_time')
                    ? (string) $this->input('end_time')
                    : (string) $schedule->end_time;

                if ($endTime <= $startTime) {
                    $validator->errors()->add('end_time', 'Jam selesai harus lebih besar dari jam mulai.');

                    return;
                }

                $conflicting = Schedule::query()
                    ->where('id', '!=', $schedule->id)
                    ->where('doctor_id', $doctorId)
                    ->whereDate('date', $date)
                    ->where('start_time', '<', $endTime)
                    ->where('end_time', '>', $startTime)
                    ->first();

                if (! $conflicting) {
                    return;
                }

                if ($conflicting->start_time === $startTime && $conflicting->end_time === $endTime) {
                    $validator->errors()->add(
                        'start_time',
                        'Jadwal dokter pada tanggal dan rentang jam tersebut sudah terdaftar.'
                    );

                    return;
                }

                $validator->errors()->add(
                    'start_time',
                    'Jadwal dokter tumpang tindih dengan jadwal praktik lain pada tanggal tersebut.'
                );
            },
        ];
    }
}
