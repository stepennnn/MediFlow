<?php

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreClinicRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $merged = [];

        if (! $this->has('clinic_code') && $this->has('code')) {
            $merged['clinic_code'] = strtoupper(trim((string) $this->input('code')));
        } elseif ($this->has('clinic_code')) {
            $merged['clinic_code'] = strtoupper(trim((string) $this->input('clinic_code')));
        }

        if (! $this->has('short_description') && $this->has('description')) {
            $merged['short_description'] = $this->input('description');
        }

        if (! $this->has('daily_quota') && $this->has('dailyQuota')) {
            $merged['daily_quota'] = $this->input('dailyQuota');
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
            'clinic_code' => ['required', 'string', 'max:50', 'unique:clinics,clinic_code'],
            'name' => ['required', 'string', 'max:100'],
            'short_description' => ['nullable', 'string'],
            'room' => ['nullable', 'string', 'max:100'],
            'fee' => ['required', 'integer', 'min:0'],
            'daily_quota' => ['sometimes', 'integer', 'min:1'],
            'status' => ['sometimes', 'string', Rule::in(['Aktif', 'Nonaktif'])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'clinic_code.required' => 'Kode poliklinik wajib diisi.',
            'clinic_code.unique' => 'Kode poliklinik sudah digunakan.',
            'name.required' => 'Nama poliklinik wajib diisi.',
            'fee.required' => 'Biaya konsultasi wajib diisi.',
            'fee.integer' => 'Biaya konsultasi harus berupa angka bulat.',
            'fee.min' => 'Biaya konsultasi tidak boleh negatif.',
            'daily_quota.min' => 'Kuota harian minimal 1.',
            'status.in' => 'Status poliklinik harus Aktif atau Nonaktif.',
        ];
    }
}
