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
                'phone' => '0811-9023-1001',
                'description' => 'Spesialis penyakit dalam dengan fokus gangguan metabolik, hipertensi, dan penyakit kronis.',
                'status' => 'Aktif',
                'schedule_days' => 'Senin, Selasa, Rabu, Kamis, Jumat, Sabtu',
                'schedule_hours' => '09:00 - 12:00 WIB',
                'total_quota' => 20,
                'fee' => 250000,
                'experience' => '12 Tahun Pengalaman',
                'sip_number' => '446/SIP-PD/2023/0812',
            ],
            [
                'doctor_code' => 'PDOK-02',
                'clinic_code' => 'POLI-UMUM',
                'name' => 'dr. Hendra Wijaya, M.Kes',
                'specialty' => 'Dokter Umum',
                'room' => 'Ruang 101',
                'phone' => '0811-9023-1120',
                'description' => 'Dokter layanan primer berpengalaman dalam penanganan keluhan akut dan pemeriksaan kesehatan berkala.',
                'status' => 'Aktif',
                'schedule_days' => 'Senin, Selasa, Rabu, Kamis, Jumat, Sabtu',
                'schedule_hours' => '08:00 - 14:00 WIB',
                'total_quota' => 30,
                'fee' => 85000,
                'experience' => '9 Tahun Pengalaman',
                'sip_number' => '446/SIP-UMM/2023/1021',
            ],
            [
                'doctor_code' => 'PDOK-03',
                'clinic_code' => 'POLI-ANAK',
                'name' => 'dr. Farah Aulia, Sp.A',
                'specialty' => 'Spesialis Anak',
                'room' => 'Ruang 201',
                'phone' => '0813-5521-4409',
                'description' => 'Dokter spesialis anak yang menangani pemantauan tumbuh kembang, imunisasi, dan infeksi pediatrik.',
                'status' => 'Aktif',
                'schedule_days' => 'Senin, Selasa, Rabu, Kamis, Jumat',
                'schedule_hours' => '08:30 - 13:30 WIB',
                'total_quota' => 20,
                'fee' => 175000,
                'experience' => '10 Tahun Pengalaman',
                'sip_number' => '446/SIP-ANK/2024/0745',
            ],
            [
                'doctor_code' => 'PDOK-04',
                'clinic_code' => 'POLI-GIGI',
                'name' => 'drg. Nadia Larasati, Sp.KG',
                'specialty' => 'Spesialis Konservasi Gigi',
                'room' => 'Ruang 104',
                'phone' => '0812-3400-8812',
                'description' => 'Spesialis konservasi gigi dengan fokus perawatan saluran akar, estetika, dan restorasi gigi.',
                'status' => 'Aktif',
                'schedule_days' => 'Senin, Rabu, Jumat, Sabtu',
                'schedule_hours' => '09:00 - 15:00 WIB',
                'total_quota' => 16,
                'fee' => 150000,
                'experience' => '8 Tahun Pengalaman',
                'sip_number' => '446/SIP-GIG/2024/0388',
            ],
            [
                'doctor_code' => 'PDOK-05',
                'clinic_code' => 'POLI-JANTUNG',
                'name' => 'dr. Bima Pramudya, Sp.JP',
                'specialty' => 'Spesialis Jantung & Pembuluh Darah',
                'room' => 'Ruang 204',
                'phone' => '0812-7700-1122',
                'description' => 'Konsultan kardiologi klinik untuk pemeriksaan EKG, evaluasi hipertensi, dan rehabilitasi jantung.',
                'status' => 'Aktif',
                'schedule_days' => 'Selasa, Kamis, Sabtu',
                'schedule_hours' => '10:00 - 14:00 WIB',
                'total_quota' => 15,
                'fee' => 300000,
                'experience' => '14 Tahun Pengalaman',
                'sip_number' => '446/SIP-JP/2023/0419',
            ],
            [
                'doctor_code' => 'PDOK-06',
                'clinic_code' => 'POLI-KANDUNGAN',
                'name' => 'dr. Aditya Mahendra, Sp.OG',
                'specialty' => 'Spesialis Obstetri & Ginekologi',
                'room' => 'Ruang 203',
                'phone' => '0815-8820-3317',
                'description' => 'Spesialis kebidanan dan kandungan untuk pemeriksaan kehamilan rutin, USG, dan konsultasi reproduksi.',
                'status' => 'Aktif',
                'schedule_days' => 'Senin, Selasa, Rabu, Kamis, Jumat',
                'schedule_hours' => '10:00 - 16:00 WIB',
                'total_quota' => 18,
                'fee' => 220000,
                'experience' => '11 Tahun Pengalaman',
                'sip_number' => '446/SIP-OG/2023/0912',
            ],
            [
                'doctor_code' => 'PDOK-07',
                'clinic_code' => 'POLI-PD',
                'name' => 'dr. Kartika Sari, Sp.PD',
                'specialty' => 'Spesialis Penyakit Dalam',
                'room' => 'Ruang 103',
                'phone' => '0816-4410-9022',
                'description' => 'Spesialis penyakit dalam untuk konsultasi endoskopi, diabetes melitus, dan kesehatan pencernaan.',
                'status' => 'Aktif',
                'schedule_days' => 'Senin, Rabu, Jumat',
                'schedule_hours' => '14:00 - 17:00 WIB',
                'total_quota' => 16,
                'fee' => 250000,
                'experience' => '10 Tahun Pengalaman',
                'sip_number' => '446/SIP-PD/2022/0611',
            ],
            [
                'doctor_code' => 'PDOK-08',
                'clinic_code' => 'POLI-UMUM',
                'name' => 'dr. Bagus Prakoso',
                'specialty' => 'Dokter Umum',
                'room' => 'Ruang 105',
                'phone' => '0818-2211-3344',
                'description' => 'Dokter umum layanan sore dan malam untuk konsultasi akut dan perawatan luka ringan.',
                'status' => 'Aktif',
                'schedule_days' => 'Senin, Selasa, Rabu, Kamis, Jumat, Sabtu, Minggu',
                'schedule_hours' => '14:00 - 21:00 WIB',
                'total_quota' => 25,
                'fee' => 85000,
                'experience' => '6 Tahun Pengalaman',
                'sip_number' => '446/SIP-UMM/2024/1190',
            ],
        ];

        $clinics = Clinic::all()->keyBy('clinic_code');

        foreach ($doctors as $doctor) {
            $clinic = $clinics->get($doctor['clinic_code']);
            if (! $clinic) {
                continue;
            }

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
