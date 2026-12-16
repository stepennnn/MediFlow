<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $seedDemoAllowed = app()->environment(['local', 'testing', 'staging', 'demo'])
            || filter_var(env('SEED_DEMO_ACCOUNTS', false), FILTER_VALIDATE_BOOLEAN);

        if (! $seedDemoAllowed) {
            return;
        }

        $users = [
            [
                'name' => 'Rina Kusuma, A.Md.Kes',
                'email' => 'admin@mediflow.id',
                'password' => 'password123',
                'role' => 'petugas',
                'phone' => '0812-8810-4421',
                'birth_date' => '1992-05-14',
                'gender' => 'Perempuan',
                'address' => 'Jl. Kesehatan No. 10, Bandung',
                'mrn' => null,
                'nik' => null,
                'status' => 'Aktif',
            ],
            [
                'name' => 'Bagas Pratama, S.Kom',
                'email' => 'petugas.sore@mediflow.id',
                'password' => 'password123',
                'role' => 'petugas',
                'phone' => '0813-7721-9014',
                'birth_date' => '1995-09-22',
                'gender' => 'Laki-laki',
                'address' => 'Jl. Cihampelas No. 25, Bandung',
                'mrn' => null,
                'nik' => null,
                'status' => 'Aktif',
            ],
            [
                'name' => 'Ahmad Fauzi',
                'email' => 'ahmad.fauzi@mediflow.id',
                'password' => 'password123',
                'role' => 'pasien',
                'phone' => '0812-3456-7890',
                'birth_date' => '1990-04-18',
                'gender' => 'Laki-laki',
                'address' => 'Jl. Merdeka No. 45, Bandung',
                'mrn' => 'RM-2026-0001',
                'nik' => '3273011804900001',
                'status' => 'Aktif',
            ],
            [
                'name' => 'Siti Rahmawati',
                'email' => 'siti.rahma@mediflow.id',
                'password' => 'password123',
                'role' => 'pasien',
                'phone' => '0812-4410-8921',
                'birth_date' => '1994-06-15',
                'gender' => 'Perempuan',
                'address' => 'Jl. Melati Indah No. 18, Bandung',
                'mrn' => 'RM-2026-0041',
                'nik' => '3273015506940002',
                'status' => 'Aktif',
            ],
            [
                'name' => 'Budi Santoso',
                'email' => 'budi.santoso@mediflow.id',
                'password' => 'password123',
                'role' => 'pasien',
                'phone' => '0813-9901-2231',
                'birth_date' => '1989-03-12',
                'gender' => 'Laki-laki',
                'address' => 'Komp. Bumi Asri Blok C4, Cimahi',
                'mrn' => 'RM-2026-0087',
                'nik' => '3273051203890005',
                'status' => 'Aktif',
            ],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
                ['email' => $user['email']],
                $user
            );
        }
    }
}
