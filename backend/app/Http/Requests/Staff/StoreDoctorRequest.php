<?php

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDoctorRequest extends FormRequest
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
        return [
            'doctor_code' => ['sometimes', 'nullable', 'string', 'max:50', 'unique:doctors,doctor_code'],
            'clinic_id' => ['required', 'integer', 'exists:clinics,id'],
            'name' => ['required', 'string', 'max:100'],
            'specialty' => ['required', 'string', 'max:100'],
            'room' => ['nullable', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:20'],
            'description' => ['nullable', 'string'],
            'status' => ['sometimes', 'string', Rule::in(['Aktif', 'Cuti', 'Nonaktif'])],
            'schedule_days' => ['nullable', 'string', 'max:255'],
            'schedule_hours' => ['nullable', 'string', 'max:100'],
            'total_quota' => ['sometimes', 'integer', 'min:0'],
            'fee' => ['sometimes', 'integer', 'min:0'],
            'experience' => ['nullable', 'string', 'max:100'],
            'sip_number' => ['nullable', 'string', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'clinic_id.required' => 'Poliklinik wajib dipilih.',
            'clinic_id.exists' => 'Poliklinik yang dipilih tidak ditemukan.',
            'name.required' => 'Nama dokter wajib diisi.',
            'specialty.required' => 'Spesialisasi dokter wajib diisi.',
            'phone.max' => 'Nomor telepon maksimal 20 karakter.',
            'status.in' => 'Status dokter harus Aktif, Cuti, atau Nonaktif.',
        ];
    }
}
