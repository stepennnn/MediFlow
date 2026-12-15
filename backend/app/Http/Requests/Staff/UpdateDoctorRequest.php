<?php

namespace App\Http\Requests\Staff;

use App\Models\Doctor;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDoctorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $merged = [];

        if (! $this->has('clinic_id') && $this->has('serviceId')) {
            $merged['clinic_id'] = $this->input('serviceId');
        }

        if (! $this->has('sip_number') && $this->has('sipNumber')) {
            $merged['sip_number'] = $this->input('sipNumber');
        }

        if (! $this->has('schedule_days') && $this->has('practiceDays')) {
            $days = $this->input('practiceDays');
            $merged['schedule_days'] = is_array($days) ? implode(', ', $days) : $days;
        }

        if (! $this->has('schedule_hours') && $this->has('practiceHours')) {
            $merged['schedule_hours'] = $this->input('practiceHours');
        }

        if (! $this->has('total_quota') && $this->has('totalQuota')) {
            $merged['total_quota'] = $this->input('totalQuota');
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
        $doctor = $this->route('doctor');
        $doctorId = $doctor instanceof Doctor ? $doctor->id : $doctor;

        return [
            'doctor_code' => [
                'sometimes',
                'required',
                'string',
                'max:50',
                Rule::unique('doctors', 'doctor_code')->ignore($doctorId),
            ],
            'clinic_id' => ['sometimes', 'required', 'integer', 'exists:clinics,id'],
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'specialty' => ['sometimes', 'required', 'string', 'max:100'],
            'room' => ['sometimes', 'nullable', 'string', 'max:100'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:20'],
            'description' => ['sometimes', 'nullable', 'string'],
            'status' => ['sometimes', 'string', Rule::in(['Aktif', 'Cuti', 'Nonaktif'])],
            'schedule_days' => ['sometimes', 'nullable', 'string', 'max:255'],
            'schedule_hours' => ['sometimes', 'nullable', 'string', 'max:100'],
            'total_quota' => ['sometimes', 'integer', 'min:0'],
            'fee' => ['sometimes', 'integer', 'min:0'],
            'experience' => ['sometimes', 'nullable', 'string', 'max:100'],
            'sip_number' => ['sometimes', 'nullable', 'string', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'clinic_id.exists' => 'Poliklinik yang dipilih tidak ditemukan.',
            'name.required' => 'Nama dokter wajib diisi.',
            'specialty.required' => 'Spesialisasi dokter wajib diisi.',
            'phone.max' => 'Nomor telepon maksimal 20 karakter.',
            'status.in' => 'Status dokter harus Aktif, Cuti, atau Nonaktif.',
        ];
    }
}
