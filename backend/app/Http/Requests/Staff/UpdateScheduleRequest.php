<?php

namespace App\Http\Requests\Staff;

use App\Models\Schedule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $normalized = [];

        foreach (['start_time', 'end_time'] as $field) {
            $value = $this->input($field);
            if (is_string($value) && preg_match('/^\d{2}:\d{2}$/', $value)) {
                $normalized[$field] = $value.':00';
            }
        }

        if ($normalized !== []) {
            $this->merge($normalized);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'doctor_id' => ['sometimes', 'required', 'integer', 'exists:doctors,id'],
            'service_id' => ['sometimes', 'required', 'integer', 'exists:services,id'],
            'practice_date' => ['sometimes', 'required', 'date_format:Y-m-d'],
            'start_time' => ['sometimes', 'required', 'date_format:H:i:s'],
            'end_time' => ['sometimes', 'required', 'date_format:H:i:s'],
            'quota' => ['sometimes', 'required', 'integer', 'min:1'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'doctor_id.required' => 'Dokter wajib dipilih.',
            'doctor_id.exists' => 'Dokter yang dipilih tidak ditemukan.',
            'service_id.required' => 'Layanan poliklinik wajib dipilih.',
            'service_id.exists' => 'Layanan poliklinik yang dipilih tidak ditemukan.',
            'practice_date.required' => 'Tanggal praktik wajib diisi.',
            'practice_date.date_format' => 'Format tanggal praktik harus YYYY-MM-DD.',
            'start_time.required' => 'Jam mulai wajib diisi.',
            'start_time.date_format' => 'Format jam mulai tidak valid (gunakan HH:MM atau HH:MM:SS).',
            'end_time.required' => 'Jam selesai wajib diisi.',
            'end_time.date_format' => 'Format jam selesai tidak valid (gunakan HH:MM atau HH:MM:SS).',
            'quota.required' => 'Kuota pasien wajib diisi.',
            'quota.integer' => 'Kuota pasien harus berupa bilangan bulat.',
            'quota.min' => 'Kuota pasien minimal 1.',
            'is_active.boolean' => 'Status aktif jadwal harus berupa nilai boolean.',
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

                $doctorId = $this->has('doctor_id') ? $this->integer('doctor_id') : $schedule->doctor_id;
                $practiceDate = $this->has('practice_date')
                    ? (string) $this->input('practice_date')
                    : $schedule->practice_date->format('Y-m-d');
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
                    ->whereDate('practice_date', $practiceDate)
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
