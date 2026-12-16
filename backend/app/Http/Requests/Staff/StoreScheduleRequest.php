<?php

namespace App\Http\Requests\Staff;

use App\Models\Doctor;
use App\Models\Schedule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreScheduleRequest extends FormRequest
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
            'doctor_id' => ['required', 'integer', 'exists:doctors,id'],
            'clinic_id' => ['required', 'integer', 'exists:clinics,id'],
            'date' => ['required', 'date_format:Y-m-d'],
            'session_name' => ['required', 'string', 'max:100'],
            'start_time' => ['required', 'date_format:H:i:s'],
            'end_time' => ['required', 'date_format:H:i:s', 'after:start_time'],
            'room' => ['nullable', 'string', 'max:100'],
            'quota' => ['required', 'integer', 'min:1'],
            'filled' => ['sometimes', 'integer', 'min:0'],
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
            'doctor_id.required' => 'Dokter wajib dipilih.',
            'doctor_id.exists' => 'Dokter yang dipilih tidak ditemukan.',
            'clinic_id.required' => 'Poliklinik wajib dipilih.',
            'clinic_id.exists' => 'Poliklinik yang dipilih tidak ditemukan.',
            'date.required' => 'Tanggal praktik wajib diisi.',
            'date.date_format' => 'Format tanggal praktik harus YYYY-MM-DD.',
            'session_name.required' => 'Nama sesi praktik wajib diisi.',
            'start_time.required' => 'Jam mulai wajib diisi.',
            'end_time.required' => 'Jam selesai wajib diisi.',
            'end_time.after' => 'Jam selesai harus lebih besar dari jam mulai.',
            'quota.required' => 'Kuota pasien wajib diisi.',
            'quota.min' => 'Kuota pasien minimal 1.',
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

                $quota = $this->integer('quota');
                $filled = $this->integer('filled', 0);
                if ($filled > $quota) {
                    $validator->errors()->add('quota', 'Kuota maksimal tidak boleh lebih kecil dari jumlah terisi.');

                    return;
                }

                $doctorId = $this->integer('doctor_id');
                $clinicId = $this->integer('clinic_id');
                $doctor = Doctor::find($doctorId);
                if ($doctor && (int) $doctor->clinic_id !== $clinicId) {
                    $validator->errors()->add(
                        'clinic_id',
                        'Dokter yang dipilih tidak terdaftar pada poliklinik tersebut.'
                    );

                    return;
                }

                $date = (string) $this->input('date');
                $startTime = (string) $this->input('start_time');
                $endTime = (string) $this->input('end_time');

                $conflicting = Schedule::query()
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
