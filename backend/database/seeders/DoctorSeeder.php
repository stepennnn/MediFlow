<?php

namespace Database\Seeders;

use App\Models\Clinic;
use App\Models\Doctor;
use Illuminate\Database\Seeder;

class DoctorSeeder extends Seeder
{
    public function run(): void
    {
        $doctors = [
            [
                'doctor_code' => 'PDOK-01',
                'clinic_code' => 'POLI-PD',
                'name' => 'dr. Ratna Dewi, Sp.PD',
                'specialty' => 'Spesialis Penyakit Dalam',
                'room' => 'Ruang 102',
                'schedule_days' => 'Senin - Sabtu',
                'schedule_hours' => '09:00 - 12:00 WIB',
                'total_quota' => 20,
                'remaining_quota' => 6,
                'fee' => 250000,
                'experience' => '12 Tahun Pengalaman',
                'sip_number' => '446/SIP-PD/2023/0812',
                'sessions' => [
                    ['id' => 'S-PD-1', 'label' => 'Sesi Pagi', 'hours' => '09:00 - 12:00 WIB', 'remaining' => 6],
                    ['id' => 'S-PD-2', 'label' => 'Sesi Sore', 'hours' => '16:00 - 19:00 WIB', 'remaining' => 4],
                ],
            ],
            [
                'doctor_code' => 'PDOK-02',
                'clinic_code' => 'POLI-UMUM',
                'name' => 'dr. Hendra Wijaya, M.Kes',
                'specialty' => 'Dokter Umum',
                'room' => 'Ruang 101',
                'schedule_days' => 'Setiap Hari',
                'schedule_hours' => '08:00 - 14:00 WIB',
                'total_quota' => 30,
                'remaining_quota' => 11,
                'fee' => 85000,
                'experience' => '9 Tahun Pengalaman',
                'sip_number' => '446/SIP-UMM/2023/1021',
                'sessions' => [
                    ['id' => 'S-UM-1', 'label' => 'Sesi Pagi', 'hours' => '08:00 - 11:30 WIB', 'remaining' => 7],
                    ['id' => 'S-UM-2', 'label' => 'Sesi Siang', 'hours' => '12:30 - 15:30 WIB', 'remaining' => 4],
                ],
            ],
            [
                'doctor_code' => 'PDOK-03',
                'clinic_code' => 'POLI-ANAK',
                'name' => 'dr. Farah Aulia, Sp.A',
                'specialty' => 'Spesialis Anak',
                'room' => 'Ruang 201',
                'schedule_days' => 'Senin - Jumat',
                'schedule_hours' => '08:30 - 13:30 WIB',
                'total_quota' => 20,
                'remaining_quota' => 5,
                'fee' => 175000,
                'experience' => '10 Tahun Pengalaman',
                'sip_number' => '446/SIP-ANK/2024/0745',
                'sessions' => [
                    ['id' => 'S-AN-1', 'label' => 'Sesi Pagi', 'hours' => '08:30 - 11:30 WIB', 'remaining' => 3],
                    ['id' => 'S-AN-2', 'label' => 'Sesi Siang', 'hours' => '12:00 - 14:00 WIB', 'remaining' => 2],
                ],
            ],
            [
                'doctor_code' => 'PDOK-04',
                'clinic_code' => 'POLI-GIGI',
                'name' => 'drg. Nadia Larasati, Sp.KG',
                'specialty' => 'Spesialis Konservasi Gigi',
                'room' => 'Ruang 104',
                'schedule_days' => 'Senin, Rabu, Jumat, Sabtu',
                'schedule_hours' => '09:00 - 15:00 WIB',
                'total_quota' => 16,
                'remaining_quota' => 4,
                'fee' => 150000,
                'experience' => '8 Tahun Pengalaman',
                'sip_number' => '446/SIP-GIG/2024/0388',
                'sessions' => [
                    ['id' => 'S-GG-1', 'label' => 'Sesi Pagi', 'hours' => '09:00 - 12:00 WIB', 'remaining' => 2],
                    ['id' => 'S-GG-2', 'label' => 'Sesi Siang', 'hours' => '13:00 - 15:30 WIB', 'remaining' => 2],
                ],
            ],
            [
                'doctor_code' => 'PDOK-05',
                'clinic_code' => 'POLI-JANTUNG',
                'name' => 'dr. Bima Pramudya, Sp.JP',
                'specialty' => 'Spesialis Jantung & Pembuluh Darah',
                'room' => 'Ruang 204',
                'schedule_days' => 'Selasa, Kamis, Sabtu',
                'schedule_hours' => '10:00 - 14:00 WIB',
                'total_quota' => 15,
                'remaining_quota' => 3,
                'fee' => 300000,
                'experience' => '14 Tahun Pengalaman',
                'sip_number' => '446/SIP-JP/2023/0419',
                'sessions' => [
                    ['id' => 'S-JP-1', 'label' => 'Sesi Pagi', 'hours' => '10:00 - 13:00 WIB', 'remaining' => 3],
                ],
            ],
            [
                'doctor_code' => 'PDOK-06',
                'clinic_code' => 'POLI-KANDUNGAN',
                'name' => 'dr. Aditya Mahendra, Sp.OG',
                'specialty' => 'Spesialis Obstetri & Ginekologi',
                'room' => 'Ruang 203',
                'schedule_days' => 'Senin - Jumat',
                'schedule_hours' => '10:00 - 16:00 WIB',
                'total_quota' => 18,
                'remaining_quota' => 7,
                'fee' => 220000,
                'experience' => '11 Tahun Pengalaman',
                'sip_number' => '446/SIP-OG/2023/0912',
                'sessions' => [
                    ['id' => 'S-KD-1', 'label' => 'Sesi Pagi', 'hours' => '10:00 - 13:00 WIB', 'remaining' => 4],
                    ['id' => 'S-KD-2', 'label' => 'Sesi Sore', 'hours' => '14:00 - 16:30 WIB', 'remaining' => 3],
                ],
            ],
            [
                'doctor_code' => 'PDOK-07',
                'clinic_code' => 'POLI-PD',
                'name' => 'dr. Kartika Sari, Sp.PD',
                'specialty' => 'Spesialis Penyakit Dalam',
                'room' => 'Ruang 103',
                'schedule_days' => 'Senin, Rabu, Jumat',
                'schedule_hours' => '14:00 - 17:00 WIB',
                'total_quota' => 16,
                'remaining_quota' => 0,
                'fee' => 250000,
                'experience' => '10 Tahun Pengalaman',
                'sip_number' => '446/SIP-PD/2022/0611',
                'sessions' => [
                    ['id' => 'S-PD-3', 'label' => 'Sesi Siang', 'hours' => '14:00 - 17:00 WIB', 'remaining' => 0],
                ],
            ],
            [
                'doctor_code' => 'PDOK-08',
                'clinic_code' => 'POLI-UMUM',
                'name' => 'dr. Bagus Prakoso',
                'specialty' => 'Dokter Umum',
                'room' => 'Ruang 105',
                'schedule_days' => 'Senin - Minggu',
                'schedule_hours' => '14:00 - 21:00 WIB',
                'total_quota' => 25,
                'remaining_quota' => 9,
                'fee' => 85000,
                'experience' => '6 Tahun Pengalaman',
                'sip_number' => '446/SIP-UMM/2024/1190',
                'sessions' => [
                    ['id' => 'S-UM-3', 'label' => 'Sesi Sore', 'hours' => '14:00 - 18:00 WIB', 'remaining' => 5],
                    ['id' => 'S-UM-4', 'label' => 'Sesi Malam', 'hours' => '18:30 - 21:00 WIB', 'remaining' => 4],
                ],
            ],
        ];

        foreach ($doctors as $doctor) {
            $clinic = Clinic::where(
                'clinic_code',
                $doctor['clinic_code']
            )->firstOrFail();

            $attributes = $doctor;
            unset($attributes['clinic_code']);

            $attributes['clinic_id'] = $clinic->id;

            Doctor::updateOrCreate(
                ['doctor_code' => $doctor['doctor_code']],
                $attributes
            );
        }
    }
}
