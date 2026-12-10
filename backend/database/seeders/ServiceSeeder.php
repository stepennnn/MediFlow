<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $services = [
            [
                'name' => 'Poli Umum',
                'description' => 'Pemeriksaan kesehatan umum, konsultasi gejala akut, surat keterangan sehat, dan rujukan awal.',
                'price' => 85000.00,
                'is_active' => true,
            ],
            [
                'name' => 'Poli Gigi & Mulut',
                'description' => 'Perawatan gigi, pembersihan karang gigi, tambal gigi, pencabutan, dan konsultasi ortodonti.',
                'price' => 150000.00,
                'is_active' => true,
            ],
            [
                'name' => 'Poli Anak',
                'description' => 'Pemeriksaan tumbuh kembang anak, imunisasi dasar maupun lanjutan, serta konsultasi pediatri.',
                'price' => 175000.00,
                'is_active' => true,
            ],
            [
                'name' => 'Poli Kandungan & Kebidanan',
                'description' => 'Pemeriksaan kehamilan rutin, USG 2D/4D, konsultasi laktasi, dan kesehatan reproduksi.',
                'price' => 220000.00,
                'is_active' => true,
            ],
            [
                'name' => 'Poli Mata',
                'description' => 'Pemeriksaan refraksi, skrining glaukoma, katarak, dan kesehatan mata komprehensif.',
                'price' => 165000.00,
                'is_active' => false,
            ],
        ];

        foreach ($services as $service) {
            Service::updateOrCreate(
                ['name' => $service['name']],
                [
                    'description' => $service['description'],
                    'price' => $service['price'],
                    'is_active' => $service['is_active'],
                ]
            );
        }
    }
}
