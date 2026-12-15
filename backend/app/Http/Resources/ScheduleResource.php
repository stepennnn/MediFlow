<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ScheduleResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $date = $this->date?->format('Y-m-d');
        $remaining = max(0, (int) $this->quota - (int) $this->filled);

        return [
            'id' => (int) $this->id,
            'doctor_id' => (int) $this->doctor_id,
            'clinic_id' => (int) $this->clinic_id,
            'date' => $date,
            'day_name' => $date
                ? Carbon::parse($date)->locale('id')->translatedFormat('l')
                : null,
            'session_name' => $this->session_name,
            'start_time' => substr((string) $this->start_time, 0, 5),
            'end_time' => substr((string) $this->end_time, 0, 5),
            'room' => $this->room,
            'quota' => (int) $this->quota,
            'filled' => (int) $this->filled,
            'remaining_quota' => $remaining,
            'status' => $this->status,
            'doctor' => $this->whenLoaded('doctor', fn () => [
                'id' => (int) $this->doctor->id,
                'doctor_code' => $this->doctor->doctor_code,
                'name' => $this->doctor->name,
                'specialty' => $this->doctor->specialty,
                'status' => $this->doctor->status,
            ]),
            'clinic' => $this->whenLoaded('clinic', fn () => [
                'id' => (int) $this->clinic->id,
                'clinic_code' => $this->clinic->clinic_code,
                'name' => $this->clinic->name,
                'room' => $this->clinic->room,
                'fee' => (int) $this->clinic->fee,
                'status' => $this->clinic->status,
            ]),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
