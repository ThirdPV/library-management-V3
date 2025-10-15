<?php

namespace Database\Seeders;

use App\Models\Student;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class StudentsSeeder extends Seeder
{
    public function run(): void
    {
        Student::truncate();

        $students = [
            ['name' => 'Amine Benali', 'email' => 'amine.benali@example.com', 'registration_id' => 'STU001', 'department' => 'Informatics', 'year_of_study' => 2025],
            ['name' => 'Sara Khelifi', 'email' => 'sara.khelifi@example.com', 'registration_id' => 'STU002', 'department' => 'Mathematics', 'year_of_study' => 2025],
            ['name' => 'Yassine Boudiaf', 'email' => 'yassine.boudiaf@example.com', 'registration_id' => 'STU003', 'department' => 'Physics', 'year_of_study' => 2025],
            ['name' => 'Lina Merabet', 'email' => 'lina.merabet@example.com', 'registration_id' => 'STU004', 'department' => 'Biology', 'year_of_study' => 2025],
            ['name' => 'Rania Haddad', 'email' => 'rania.haddad@example.com', 'registration_id' => 'STU005', 'department' => 'Chemistry', 'year_of_study' => 2025],
            ['name' => 'Khaled Mebarki', 'email' => 'khaled.mebarki@example.com', 'registration_id' => 'STU006', 'department' => 'Informatics', 'year_of_study' => 2025],
            ['name' => 'Nour Belkacem', 'email' => 'nour.belkacem@example.com', 'registration_id' => 'STU007', 'department' => 'Economics', 'year_of_study' => 2025],
            ['name' => 'Sofiane Ghezali', 'email' => 'sofiane.ghezali@example.com', 'registration_id' => 'STU008', 'department' => 'History', 'year_of_study' => 2025],
            ['name' => 'Aya Cherif', 'email' => 'aya.cherif@example.com', 'registration_id' => 'STU009', 'department' => 'Law', 'year_of_study' => 2025],
            ['name' => 'Bilal Rahmani', 'email' => 'bilal.rahmani@example.com', 'registration_id' => 'STU010', 'department' => 'Architecture', 'year_of_study' => 2025],
            ['name' => 'Yasmine Lounis', 'email' => 'yasmine.lounis@example.com', 'registration_id' => 'STU011', 'department' => 'Informatics', 'year_of_study' => 2025],
            ['name' => 'Adel Ziani', 'email' => 'adel.ziani@example.com', 'registration_id' => 'STU012', 'department' => 'Physics', 'year_of_study' => 2025],
            ['name' => 'Hiba Sekkat', 'email' => 'hiba.sekkat@example.com', 'registration_id' => 'STU013', 'department' => 'Mathematics', 'year_of_study' => 2025],
            ['name' => 'Mokhtar Djellal', 'email' => 'mokhtar.djellal@example.com', 'registration_id' => 'STU014', 'department' => 'Chemistry', 'year_of_study' => 2025],
            ['name' => 'Nadia Toumi', 'email' => 'nadia.toumi@example.com', 'registration_id' => 'STU015', 'department' => 'Biology', 'year_of_study' => 2025],
            ['name' => 'Rafik Bouzid', 'email' => 'rafik.bouzid@example.com', 'registration_id' => 'STU016', 'department' => 'Law', 'year_of_study' => 2025],
            ['name' => 'Farah Ouahid', 'email' => 'farah.ouahid@example.com', 'registration_id' => 'STU017', 'department' => 'Economics', 'year_of_study' => 2025],
            ['name' => 'Tarek Hamidi', 'email' => 'tarek.hamidi@example.com', 'registration_id' => 'STU018', 'department' => 'History', 'year_of_study' => 2025],
            ['name' => 'Imene Saadi', 'email' => 'imene.saadi@example.com', 'registration_id' => 'STU019', 'department' => 'Architecture', 'year_of_study' => 2025],
            ['name' => 'Riad Kaci', 'email' => 'riad.kaci@example.com', 'registration_id' => 'STU020', 'department' => 'Informatics', 'year_of_study' => 2025],
        ];

        foreach ($students as $book) {
            Student::create($book);
        }
    }
}
