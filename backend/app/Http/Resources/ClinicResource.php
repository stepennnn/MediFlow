<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ClinicResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (int) $this->id,
            'clinic_code' => $this->clinic_code,
            'name' => $this->name,
            'short_description' => $this->short_description,
            'room' => $this->room,
            'fee' => (int) $this->fee,
            'daily_quota' => (int) $this->daily_quota,
            'status' => $this->status,
            'doctors_count' => $this->whenCounted('doctors'),
            'schedules_count' => $this->whenCounted('schedules'),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
