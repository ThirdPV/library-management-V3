<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Book extends Model
{
    protected $fillable = ['title', 'author', 'category', 'year', 'isAvailable'];

    public function borrows()
    {
        // morph relation if using borrowable polymorphic columns
        return $this->morphMany(Borrow::class, 'borrowable');
    }
}
