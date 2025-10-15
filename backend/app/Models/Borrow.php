<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Borrow extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'item_type',
        'item_id',
        'borrowDate',
        'dueDate',
        'returnDate',
        'status',
    ];

    // Each borrow belongs to a user
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Each borrow is linked to either a Book or a Thesis (polymorphic relation)
    public function borrowable()
    {
        // Morph relationship: 'item_type' + 'item_id' columns
        return $this->morphTo(null, 'item_type', 'item_id');
    }
}
