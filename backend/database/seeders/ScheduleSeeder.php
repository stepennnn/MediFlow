<?php

namespace Database\Seeders;

use App\Models\Doctor;
use App\Models\Schedule;
use App\Models\Service;
use Illuminate\Database\Seeder;

class ScheduleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $doctors = Doctor::all()->keyBy('name');
        $services = Service::all()->keyBy('name');

        $schedules = [
            [
                'doctor_name' => 'dr. Hendra Wijaya, M.Kes',
                'service_name' => 'Poli Umum',
                'practice_date' => '2026-12-14',
                'start_time' => '08:00:00',
                'end_time' => '14:00:00',
                'quota' => 30,
                'is_active' => true,
            ],
            [
                'doctor_name' => 'drg. Nadia Larasati, Sp.KG',
                'service_name' => 'Poli Gigi & Mulut',
                'practice_date' => '2026-12-14',
                'start_time' => '09:00:00',
                'end_time' => '15:00:00',
                'quota' => 16,
                'is_active' => true,
            ],
            [
                'doctor_name' => 'dr. Farah Aulia, Sp.A',
                'service_name' => 'Poli Anak',
                'practice_date' => '2026-12-14',
                'start_time' => '08:30:00',
                'end_time' => '13:30:00',
                'quota' => 20,
                'is_active' => true,
            ],
            [
                'doctor_name' => 'dr. Aditya Mahendra, Sp.OG',
                'service_name' => 'Poli Kandungan & Kebidanan',
                'practice_date' => '2026-12-14',
                'start_time' => '10:00:00',
                'end_time' => '16:00:00',
                'quota' => 18,
                'is_active' => true,
            ],
            [
                'doctor_name' => 'dr. Hendra Wijaya, M.Kes',
                'service_name' => 'Poli Umum',
                'practice_date' => '2026-12-15',
                'start_time' => '08:00:00',
                'end_time' => '12:00:00',
                'quota' => 20,
                'is_active' => true,
            ],
            [
                'doctor_name' => 'dr. Sinta Dewi, Sp.M',
                'service_name' => 'Poli Mata',
                'practice_date' => '2026-12-15',
                'start_time' => '13:00:00',
                'end_time' => '17:00:00',
                'quota' => 15,
                'is_active' => false,
            ],
            [
                'doctor_name' => 'dr. Farah Aulia, Sp.A',
                'service_name' => 'Poli Anak',
                'practice_date' => '2026-12-15',
                'start_time' => '15:00:00',
                'end_time' => '19:00:00',
                'quota' => 22,
                'is_active' => true,
            ],
        ];

        foreach ($schedules as $item) {
            $doctor = $doctors->get($item['doctor_name']);
            $service = $services->get($item['service_name']);

            if (! $doctor || ! $service) {
                continue;
            }

            Schedule::updateOrCreate(
                [
                    'doctor_id' => $doctor->id,
                    'practice_date' => $item['practice_date'],
                    'start_time' => $item['start_time'],
                    'end_time' => $item['end_time'],
                ],
                [
                    'service_id' => $service->id,
                    'quota' => $item['quota'],
                    'is_active' => $item['is_active'],
                ]
            );
        }
    }
}
