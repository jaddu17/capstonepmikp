<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BeritaController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DonasiController;
use App\Http\Controllers\Api\InfografisController;
use App\Http\Controllers\Api\JadwalDonorController;
use App\Http\Controllers\Api\PesanController;
use App\Http\Controllers\Api\StokDarahController;
use App\Http\Controllers\Api\VisitorController;

// ==========================================
// RUTE PUBLIK (Bisa diakses siapa saja)
// ==========================================
Route::post('login', [AuthController::class, 'login'])->middleware('throttle:5,1')->name('login');

// Masyarakat hanya boleh melihat data (index & show)
Route::apiResource('beritas', BeritaController::class)->only(['index', 'show']);
Route::apiResource('jadwal-donors', JadwalDonorController::class)->only(['index', 'show']);
Route::apiResource('stok-darahs', StokDarahController::class)->only(['index', 'show']);
Route::apiResource('infografis', InfografisController::class)->only(['index', 'show']);

// Masyarakat hanya boleh mengirim data/form (store)
Route::apiResource('donasis', DonasiController::class)->only(['store']);
Route::apiResource('pesans', PesanController::class)->only(['store']);

// Pelacakan & Ringkasan Pengunjung Website Publik (Auto Visitor Counter)
Route::post('visitors/track', [VisitorController::class, 'track'])->middleware('throttle:60,1');
Route::get('visitors/summary', [VisitorController::class, 'summary'])->middleware('throttle:60,1');


// ==========================================
// RUTE ADMIN (Wajib menggunakan Token Sanctum)
// ==========================================
Route::middleware('auth:sanctum')->group(function () {
    Route::post('logout', [AuthController::class, 'logout']);
    
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::put('/user/credentials', [AuthController::class, 'updateCredentials']);

    // Ringkasan Statistik Real-Time untuk Dashboard Admin (SOP Poin 5)
    Route::get('dashboard/stats', [DashboardController::class, 'stats']);

    // Admin bebas melakukan Tambah, Edit, Hapus (except index & show)
    Route::apiResource('beritas', BeritaController::class)->except(['index', 'show']);
    Route::apiResource('jadwal-donors', JadwalDonorController::class)->except(['index', 'show']);
    Route::apiResource('stok-darahs', StokDarahController::class)->except(['index', 'show']);
    Route::apiResource('infografis', InfografisController::class)->except(['index', 'show']);

    // Admin bisa melihat daftar donasi, export rekap CSV, lihat bukti, verifikasi status/nominal, dan hapus
    Route::get('donasis/export', [DonasiController::class, 'export']);
    Route::get('donasis/{donasi}/proof', [DonasiController::class, 'showProof']);
    Route::apiResource('donasis', DonasiController::class)->only(['index', 'show', 'update', 'destroy']);
    Route::apiResource('pesans', PesanController::class)->except(['store']);
    
    Route::post('stok-darahs/bulk-update', [StokDarahController::class, 'bulkUpdate']);
});