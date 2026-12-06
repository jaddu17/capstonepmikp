<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Visitor;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class VisitorTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_visit_is_tracked_and_deduplicated_per_day(): void
    {
        // Kunjungan pertama ke Beranda oleh Pengunjung A
        $res1 = $this->withHeaders(['User-Agent' => 'BrowserA'])
            ->postJson('/api/visitors/track', ['path' => '/']);

        $res1->assertStatus(200)
            ->assertJson([
                'today_visitors' => 1,
                'total_visitors' => 1,
                'total_page_views' => 1,
            ]);

        // Pengunjung A me-refresh Beranda (tetap 1 pengunjung unik, page_views jadi 2)
        $res2 = $this->withHeaders(['User-Agent' => 'BrowserA'])
            ->postJson('/api/visitors/track', ['path' => '/']);

        $res2->assertStatus(200)
            ->assertJson([
                'today_visitors' => 1,
                'total_visitors' => 1,
                'total_page_views' => 2,
            ]);

        // Pengunjung A pindah ke halaman Stok Darah (tetap 1 pengunjung unik hari ini, page_views jadi 3)
        $res3 = $this->withHeaders(['User-Agent' => 'BrowserA'])
            ->postJson('/api/visitors/track', ['path' => '/stok-darah']);

        $res3->assertStatus(200)
            ->assertJson([
                'today_visitors' => 1,
                'total_visitors' => 1,
                'total_page_views' => 3,
            ]);

        // Pengunjung B datang dari browser berbeda (pengunjung unik jadi 2, page_views jadi 4)
        $res4 = $this->withHeaders(['User-Agent' => 'BrowserB'])
            ->postJson('/api/visitors/track', ['path' => '/jadwal']);

        $res4->assertStatus(200)
            ->assertJson([
                'today_visitors' => 2,
                'total_visitors' => 2,
                'total_page_views' => 4,
            ]);
    }

    public function test_admin_paths_are_not_counted_as_public_visits(): void
    {
        $res = $this->postJson('/api/visitors/track', ['path' => '/admin/dashboard']);

        $res->assertStatus(200)
            ->assertJson([
                'today_visitors' => 0,
                'total_visitors' => 0,
                'total_page_views' => 0,
            ]);

        $this->assertEquals(0, Visitor::count());
    }

    public function test_public_can_fetch_visitor_summary(): void
    {
        $today = Carbon::today('Asia/Jakarta')->toDateString();
        $yesterday = Carbon::today('Asia/Jakarta')->subDay()->toDateString();

        Visitor::create([
            'visitor_hash' => 'hash_1',
            'visit_date' => $yesterday,
            'path' => '/',
            'views' => 3,
        ]);

        Visitor::create([
            'visitor_hash' => 'hash_1',
            'visit_date' => $today,
            'path' => '/stok-darah',
            'views' => 2,
        ]);

        $res = $this->getJson('/api/visitors/summary');

        $res->assertStatus(200)
            ->assertJson([
                'today_visitors' => 1,
                'total_visitors' => 2,
                'total_page_views' => 5,
            ]);
    }

    public function test_dashboard_stats_includes_visitor_analytics_and_top_pages(): void
    {
        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);
        Sanctum::actingAs($admin);

        $today = Carbon::today('Asia/Jakarta')->toDateString();

        Visitor::create([
            'visitor_hash' => 'hash_a',
            'visit_date' => $today,
            'path' => '/stok-darah',
            'views' => 10,
        ]);
        Visitor::create([
            'visitor_hash' => 'hash_b',
            'visit_date' => $today,
            'path' => '/',
            'views' => 4,
        ]);

        $res = $this->getJson('/api/dashboard/stats');

        $res->assertStatus(200)
            ->assertJsonStructure([
                'stats' => [
                    'visitors_today',
                    'visitors_total',
                    'page_views_total',
                ],
                'visitor_analytics' => [
                    'today_visitors',
                    'month_visitors',
                    'total_visitors',
                    'total_page_views',
                    'daily_trend',
                    'top_pages',
                ],
            ]);

        $this->assertEquals(2, $res->json('visitor_analytics.today_visitors'));
        $this->assertEquals(14, $res->json('visitor_analytics.total_page_views'));
        $this->assertCount(7, $res->json('visitor_analytics.daily_trend'));
        $this->assertEquals('/stok-darah', $res->json('visitor_analytics.top_pages.0.path'));
        $this->assertEquals('Stok Darah', $res->json('visitor_analytics.top_pages.0.label'));
    }
}
