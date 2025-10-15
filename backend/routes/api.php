<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookController;
use App\Http\Controllers\ThesisController;
use App\Http\Controllers\BorrowController;
use App\Http\Controllers\DatabaseController;
use App\Http\Controllers\UserController;

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/auth/me', [AuthController::class, 'me']);

// Protected routes
Route::middleware('auth:api')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);



    // Books
    Route::get('/books', [BookController::class, 'index']);
    Route::get('/books/stats', [BookController::class, 'stats']);
    Route::get('/books/{id}', [BookController::class, 'show']);
    Route::post('/books', [BookController::class, 'store']);
    Route::put('/books/{id}', [BookController::class, 'update']);
    Route::put('/books/{id}/availability', [BookController::class, 'updateAvailability']);
    Route::delete('/books/{id}', [BookController::class, 'destroy']);

    // Theses
    Route::get('/theses', [ThesisController::class, 'index']);
    Route::post('/theses', [ThesisController::class, 'store']);
    Route::get('/theses/search', [ThesisController::class, 'search']);
    Route::get('/theses/{id}', [ThesisController::class, 'show']);
    Route::put('/theses/{id}', [ThesisController::class, 'update']);
    Route::delete('/theses/{id}', [ThesisController::class, 'destroy']);
    Route::get('/theses/{id}/download', [ThesisController::class, 'download']);

    // Borrows
    Route::post('/borrows/request', [BorrowController::class, 'requestBorrow']);
    Route::get('/borrows/history', [BorrowController::class, 'userHistory']);
    Route::get('/borrows/all', [BorrowController::class, 'allBorrows']);
    Route::get('/borrows/pending', [BorrowController::class, 'pendingRequests']);
    Route::put('/borrows/{id}/approve', [BorrowController::class, 'approveRequest']);
    Route::put('/borrows/{id}/reject', [BorrowController::class, 'rejectRequest']);
    Route::put('/borrows/{id}/return', [BorrowController::class, 'returnItem']);

    // Users
    Route::get('/users', [UserController::class, 'index']);
    Route::put('/users/{id}/role', [UserController::class, 'updateRole']);
    Route::post('/users/create-student', [UserController::class, 'createStudent']);
    Route::get('/users/{id}', [UserController::class, 'show']);
    Route::put('/users/{id}', [UserController::class, 'update']);
    Route::delete('/users/{id}', [UserController::class, 'destroy']);


    // Database Backup & Restore (Admin/Librarian only)
    Route::get('/database/backup', [DatabaseController::class, 'backup']);
    Route::post('/database/restore', [DatabaseController::class, 'restore']);
});
