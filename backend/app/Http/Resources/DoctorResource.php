<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DoctorResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (int) $this->id,
            'doctor_code' => $this->doctor_code,
            'clinic_id' => (int) $this->clinic_id,
            'name' => $this->name,
            'specialty' => $this->specialty,
            'room' => $this->room,
            'phone' => $this->phone,
            'description' => $this->description,
            'status' => $this->status,
            'schedule_days' => $this->schedule_days,
            'schedule_hours' => $this->schedule_hours,
            'total_quota' => (int) $this->total_quota,
            'fee' => (int) $this->fee,
            'experience' => $this->experience,
            'sip_number' => $this->sip_number,
            'clinic' => $this->whenLoaded('clinic', fn () => [
                'id' => (int) $this->clinic->id,
                'clinic_code' => $this->clinic->clinic_code,
                'name' => $this->clinic->name,
                'room' => $this->clinic->room,
                'status' => $this->clinic->status,
            ]),
            'schedules_count' => $this->whenCounted('schedules'),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
