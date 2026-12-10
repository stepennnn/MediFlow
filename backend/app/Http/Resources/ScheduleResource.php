<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ScheduleResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (int) $this->id,
            'doctor_id' => (int) $this->doctor_id,
            'service_id' => (int) $this->service_id,
            'practice_date' => $this->practice_date?->format('Y-m-d'),
            'start_time' => substr((string) $this->start_time, 0, 5),
            'end_time' => substr((string) $this->end_time, 0, 5),
            'quota' => (int) $this->quota,
            'is_active' => (bool) $this->is_active,
            'doctor' => $this->whenLoaded('doctor', fn () => [
                'id' => (int) $this->doctor->id,
                'name' => $this->doctor->name,
                'specialization' => $this->doctor->specialization,
                'is_active' => (bool) $this->doctor->is_active,
            ]),
            'service' => $this->whenLoaded('service', fn () => [
                'id' => (int) $this->service->id,
                'name' => $this->service->name,
                'price' => (float) $this->service->price,
                'is_active' => (bool) $this->service->is_active,
            ]),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
