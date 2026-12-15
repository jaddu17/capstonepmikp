<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Donasi extends Model
{
    use HasFactory;

    protected $fillable = [
        'nama',
        'wa',
        'nominal',
        'keterangan',
        'proof',
        'date',
        'status',
    ];

    protected $casts = [
        'nominal' => 'integer',
    ];
}
