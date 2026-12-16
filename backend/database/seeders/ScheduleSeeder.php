<?php

namespace Database\Seeders;

use App\Models\Clinic;
use App\Models\Doctor;
use App\Models\Schedule;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class ScheduleSeeder extends Seeder
{
    public function run(): void
    {
        $doctors = Doctor::all()->keyBy('doctor_code');
        $clinics = Clinic::all()->keyBy('clinic_code');

        $today = Carbon::now('Asia/Jakarta')->toDateString();
        $tomorrow = Carbon::now('Asia/Jakarta')->addDay()->toDateString();

        $schedules = [
            [
                'doctor_code' => 'PDOK-01',
                'clinic_code' => 'POLI-PD',
                'date' => $today,
                'session_name' => 'Sesi Pagi',
                'start_time' => '09:00:00',
                'end_time' => '12:00:00',
                'room' => 'Ruang 102',
                'quota' => 20,
                'filled' => 0,
                'status' => 'Tersedia',
            ],
            [
                'doctor_code' => 'PDOK-01',
                'clinic_code' => 'POLI-PD',
                'date' => $today,
                'session_name' => 'Sesi Sore',
                'start_time' => '16:00:00',
                'end_time' => '19:00:00',
                'room' => 'Ruang 102',
                'quota' => 15,
                'filled' => 0,
                'status' => 'Tersedia',
            ],
            [
                'doctor_code' => 'PDOK-02',
                'clinic_code' => 'POLI-UMUM',
                'date' => $today,
                'session_name' => 'Sesi Pagi',
                'start_time' => '08:00:00',
                'end_time' => '11:30:00',
                'room' => 'Ruang 101',
                'quota' => 30,
                'filled' => 0,
                'status' => 'Tersedia',
            ],
            [
                'doctor_code' => 'PDOK-02',
                'clinic_code' => 'POLI-UMUM',
                'date' => $today,
                'session_name' => 'Sesi Siang',
                'start_time' => '12:30:00',
                'end_time' => '15:30:00',
                'room' => 'Ruang 101',
                'quota' => 20,
                'filled' => 0,
                'status' => 'Tersedia',
            ],
            [
                'doctor_code' => 'PDOK-03',
                'clinic_code' => 'POLI-ANAK',
                'date' => $today,
                'session_name' => 'Sesi Pagi',
                'start_time' => '08:30:00',
                'end_time' => '11:30:00',
                'room' => 'Ruang 201',
                'quota' => 20,
                'filled' => 0,
                'status' => 'Tersedia',
            ],
            [
                'doctor_code' => 'PDOK-04',
                'clinic_code' => 'POLI-GIGI',
                'date' => $today,
                'session_name' => 'Sesi Pagi',
                'start_time' => '09:00:00',
                'end_time' => '12:00:00',
                'room' => 'Ruang 104',
                'quota' => 16,
                'filled' => 0,
                'status' => 'Tersedia',
            ],
            [
                'doctor_code' => 'PDOK-05',
                'clinic_code' => 'POLI-JANTUNG',
                'date' => $tomorrow,
                'session_name' => 'Sesi Pagi',
                'start_time' => '10:00:00',
                'end_time' => '13:00:00',
                'room' => 'Ruang 204',
                'quota' => 15,
                'filled' => 0,
                'status' => 'Tersedia',
            ],
            [
                'doctor_code' => 'PDOK-06',
                'clinic_code' => 'POLI-KANDUNGAN',
                'date' => $tomorrow,
                'session_name' => 'Sesi Pagi',
                'start_time' => '10:00:00',
                'end_time' => '13:00:00',
                'room' => 'Ruang 203',
                'quota' => 18,
                'filled' => 0,
                'status' => 'Tersedia',
            ],
            [
                'doctor_code' => 'PDOK-07',
                'clinic_code' => 'POLI-PD',
                'date' => $tomorrow,
                'session_name' => 'Sesi Siang',
                'start_time' => '14:00:00',
                'end_time' => '17:00:00',
                'room' => 'Ruang 103',
                'quota' => 16,
                'filled' => 0,
                'status' => 'Tersedia',
            ],
            [
                'doctor_code' => 'PDOK-08',
                'clinic_code' => 'POLI-UMUM',
                'date' => $tomorrow,
                'session_name' => 'Sesi Sore',
                'start_time' => '14:00:00',
                'end_time' => '18:00:00',
                'room' => 'Ruang 105',
                'quota' => 25,
                'filled' => 0,
                'status' => 'Tersedia',
            ],
        ];

        foreach ($schedules as $item) {
            $doctor = $doctors->get($item['doctor_code']);
            $clinic = $clinics->get($item['clinic_code']);

            if (! $doctor || ! $clinic) {
                continue;
            }

            Schedule::updateOrCreate(
                [
                    'doctor_id' => $doctor->id,
                    'date' => $item['date'],
                    'start_time' => $item['start_time'],
                    'end_time' => $item['end_time'],
                ],
                [
                    'clinic_id' => $clinic->id,
                    'session_name' => $item['session_name'],
                    'room' => $item['room'],
                    'quota' => $item['quota'],
                    'filled' => $item['filled'],
                    'status' => $item['status'],
                ]
            );
        }
    }
}
