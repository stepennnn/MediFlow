<?php

namespace Database\Seeders;

use App\Models\Doctor;
use Illuminate\Database\Seeder;

class DoctorSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $doctors = [
            [
                'name' => 'dr. Hendra Wijaya, M.Kes',
                'specialization' => 'Dokter Umum',
                'phone' => '0811-9023-1120',
                'description' => 'Dokter layanan primer berpengalaman dalam penanganan keluhan akut dan pemeriksaan kesehatan berkala.',
                'is_active' => true,
            ],
            [
                'name' => 'drg. Nadia Larasati, Sp.KG',
                'specialization' => 'Konservasi Gigi',
                'phone' => '0812-3400-8812',
                'description' => 'Spesialis konservasi gigi dengan fokus perawatan saluran akar, estetika, dan restorasi gigi.',
                'is_active' => true,
            ],
            [
                'name' => 'dr. Farah Aulia, Sp.A',
                'specialization' => 'Spesialis Anak',
                'phone' => '0813-5521-4409',
                'description' => 'Dokter spesialis anak yang menangani pemantauan tumbuh kembang, imunisasi, dan infeksi pediatrik.',
                'is_active' => true,
            ],
            [
                'name' => 'dr. Aditya Mahendra, Sp.OG',
                'specialization' => 'Obstetri & Ginekologi',
                'phone' => '0815-8820-3317',
                'description' => 'Spesialis kebidanan dan kandungan untuk pemeriksaan kehamilan rutin, USG, dan konsultasi reproduksi.',
                'is_active' => true,
            ],
            [
                'name' => 'dr. Sinta Dewi, Sp.M',
                'specialization' => 'Spesialis Mata',
                'phone' => '0817-6612-0094',
                'description' => 'Spesialis kesehatan mata untuk pemeriksaan refraksi, deteksi dini glaukoma, dan evaluasi katarak.',
                'is_active' => false,
            ],
        ];

        foreach ($doctors as $doctor) {
            Doctor::updateOrCreate(
                ['name' => $doctor['name']],
                [
                    'specialization' => $doctor['specialization'],
                    'phone' => $doctor['phone'],
                    'description' => $doctor['description'],
                    'is_active' => $doctor['is_active'],
                ]
            );
        }
    }
}
