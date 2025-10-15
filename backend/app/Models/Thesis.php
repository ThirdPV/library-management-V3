<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Thesis extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'studentAuthor',
        'supervisor',
        'company',
        'department',
        'abstract',
        'keywords',
        'year',
        'developmentTool',
        'file_path',
        'isAvailable',
    ];

    public function borrows()
    {
        return $this->morphMany(Borrow::class, 'borrowable');
    }
}
