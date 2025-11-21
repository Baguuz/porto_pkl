<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Project;
use App\Models\Profile;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create Admin User
        User::factory()->create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('admin123'),
        ]);

        // Create Profile
        Profile::create([
            'name' => 'John Doe',
            'role' => 'Web Developer',
            'bio' => 'Passionate Full Stack Developer with expertise in modern web technologies. Building innovative solutions that make a difference.',
            'contact' => [
                'email' => 'john.doe@example.com',
                'github' => 'https://github.com/johndoe',
                'linkedin' => 'https://linkedin.com/in/johndoe',
                'portfolio' => 'https://johndoe.dev',
                'company' => [
                    'name' => 'PT. Contoso Teknologi',
                    'description' => 'Perusahaan teknologi yang berfokus pada pengembangan solusi web modern dan layanan digital.',
                    'website' => 'https://contoso.co.id',
                    'email' => 'info@contoso.co.id',
                    'phone' => '+62-21-555-1234',
                    'address' => 'Jl. Merdeka No. 123, Jakarta',
                    'location_map_url' => 'https://maps.google.com/?q=Jl.+Merdeka+No.+123,+Jakarta',
                    'services' => ['Pengembangan Web', 'Konsultasi IT', 'UI/UX Design'],
                    'subsidiaries' => ['Contoso Labs', 'Contoso Studio'],
                    'images' => [
                        'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&q=80',
                        'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=800&q=80',
                        'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
                    ],
                ],
                'timeline' => [
                    ['date' => 'Week 1', 'title' => 'Orientasi & Setup', 'description' => 'Pengenalan lingkungan kerja dan setup tools.'],
                    ['date' => 'Week 2', 'title' => 'Analisis Kebutuhan', 'description' => 'Menganalisis fitur dan merancang arsitektur sederhana.'],
                    ['date' => 'Week 3-4', 'title' => 'Implementasi Fitur', 'description' => 'Mengerjakan modul inti aplikasi dan integrasi API.'],
                    ['date' => 'Week 5', 'title' => 'Testing & Perbaikan', 'description' => 'UAT, perbaikan bug, dan penyempurnaan UI/UX.'],
                ],
            ],
        ]);

        // Create Sample Projects
        $projects = [
            [
                'title' => 'E-Commerce Platform',
                'description' => 'A modern e-commerce platform built with Next.js and Laravel, featuring real-time inventory management, secure payment processing, and an intuitive admin dashboard.',
                'link' => 'https://ecommerce-demo.example.com',
                'image_url' => 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80',
                'tags' => 'Next.js, Laravel, TypeScript, MySQL',
                'is_published' => true,
            ],
            [
                'title' => 'Task Management App',
                'description' => 'Collaborative task management application with real-time updates, drag-and-drop functionality, and team collaboration features. Built with React and Node.js.',
                'link' => 'https://task-app-demo.example.com',
                'image_url' => 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800&q=80',
                'tags' => 'React, Node.js, MongoDB, Socket.io',
                'is_published' => true,
            ],
            [
                'title' => 'Weather Dashboard',
                'description' => 'Beautiful weather dashboard application showing real-time weather data, forecasts, and interactive maps. Features dark mode and responsive design.',
                'link' => 'https://weather-demo.example.com',
                'image_url' => 'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=800&q=80',
                'tags' => 'Vue.js, Express, OpenWeather API',
                'is_published' => true,
            ],
            [
                'title' => 'Social Media Analytics',
                'description' => 'Comprehensive analytics dashboard for social media metrics with beautiful charts, data visualization, and export capabilities.',
                'link' => 'https://analytics-demo.example.com',
                'image_url' => 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
                'tags' => 'Angular, Python, Django, D3.js',
                'is_published' => true,
            ],
            [
                'title' => 'Recipe Sharing Platform',
                'description' => 'A community-driven recipe sharing platform where users can discover, share, and rate recipes. Features advanced search and meal planning tools.',
                'link' => 'https://recipes-demo.example.com',
                'image_url' => 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&q=80',
                'tags' => 'React, Firebase, Material-UI',
                'is_published' => true,
            ],
            [
                'title' => 'Cryptocurrency Tracker',
                'description' => 'Real-time cryptocurrency price tracker with portfolio management, price alerts, and detailed market analysis. Built with modern web technologies.',
                'link' => 'https://crypto-demo.example.com',
                'image_url' => 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&q=80',
                'tags' => 'Next.js, TypeScript, CoinGecko API',
                'is_published' => true,
            ],
            [
                'title' => 'Music Streaming App',
                'description' => 'Feature-rich music streaming application with playlist creation, offline mode, and social sharing capabilities.',
                'link' => 'https://music-demo.example.com',
                'image_url' => 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80',
                'tags' => 'React Native, Node.js, PostgreSQL',
                'is_published' => false,
            ],
            [
                'title' => 'Blog Platform',
                'description' => 'Modern blogging platform with markdown support, syntax highlighting, and SEO optimization features.',
                'link' => 'https://blog-demo.example.com',
                'image_url' => 'https://images.unsplash.com/photo-1486312338219-ce68e2c6f44d?w=800&q=80',
                'tags' => 'Gatsby, Contentful, GraphQL',
                'is_published' => true,
            ],
        ];

        foreach ($projects as $project) {
            Project::create($project);
        }

        $this->command->info('Database seeded successfully!');
        $this->command->info('Admin credentials: admin@example.com / admin123');
    }
}
