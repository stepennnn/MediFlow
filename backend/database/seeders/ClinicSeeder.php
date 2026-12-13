<?php

namespace Database\Seeders;

use App\Models\Clinic;
use Illuminate\Database\Seeder;

class ClinicSeeder extends Seeder
{
    public function run(): void
    {
        $clinics = [
            [
                'clinic_code' => 'POLI-UMUM',
                'name' => 'Poli Umum',
                'short_description' => 'Konsultasi kesehatan dasar, surat sehat, dan penanganan keluhan akut.',
                'room' => 'Ruang 101',
                'fee' => 85000,
                'daily_quota' => 40,
                'status' => 'Aktif',
            ],
            [
                'clinic_code' => 'POLI-GIGI',
                'name' => 'Poli Gigi & Mulut',
                'short_description' => 'Perawatan gigi, pembersihan karang, tambal, dan konsultasi ortodonti.',
                'room' => 'Ruang 104',
                'fee' => 150000,
                'daily_quota' => 20,
                'status' => 'Aktif',
            ],
            [
                'clinic_code' => 'POLI-ANAK',
                'name' => 'Poli Anak',
                'short_description' => 'Pemantauan tumbuh kembang, imunisasi lengkap, dan kesehatan pediatri.',
                'room' => 'Ruang 201',
                'fee' => 175000,
                'daily_quota' => 25,
                'status' => 'Aktif',
            ],
            [
                'clinic_code' => 'POLI-PD',
                'name' => 'Poli Penyakit Dalam',
                'short_description' => 'Penanganan penyakit kronis, metabolik, hipertensi, dan konsultasi spesialis.',
                'room' => 'Ruang 102',
                'fee' => 250000,
                'daily_quota' => 24,
                'status' => 'Aktif',
            ],
            [
                'clinic_code' => 'POLI-JANTUNG',
                'name' => 'Poli Jantung',
                'short_description' => 'Pemeriksaan EKG, konsultasi kardiovaskular, dan rehabilitasi jantung.',
                'room' => 'Ruang 204',
                'fee' => 300000,
                'daily_quota' => 15,
                'status' => 'Aktif',
            ],
            [
                'clinic_code' => 'POLI-KANDUNGAN',
                'name' => 'Kandungan',
                'short_description' => 'Pemeriksaan kehamilan rutin, USG 2D/4D, dan kesehatan reproduksi.',
                'room' => 'Ruang 203',
                'fee' => 220000,
                'daily_quota' => 18,
                'status' => 'Aktif',
            ],
        ];

        foreach ($clinics as $clinic) {
            Clinic::updateOrCreate(
                ['clinic_code' => $clinic['clinic_code']],
                $clinic
            );
        }
    }
}
