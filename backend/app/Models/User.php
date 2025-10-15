<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'registration_id',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    // 🪪 JWT methods
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [];
    }

    // 👥 Role helpers
    public function isAdmin()
    {
        return $this->role === 'ADMIN';
    }

    public function isLibrarian()
    {
        return $this->role === 'LIBRARIAN';
    }

    public function isStudent()
    {
        return $this->role === 'STUDENT';
    }

    public function isLibrarianOrAdmin()
    {
        return in_array($this->role, ['LIBRARIAN', 'ADMIN']);
    }

    // 📚 Relationships
    public function borrows()
    {
        return $this->hasMany(Borrow::class);
    }
}
