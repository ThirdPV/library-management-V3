<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Borrow;
use App\Models\Book;
use App\Models\Thesis;

class BorrowController extends Controller
{
    /**
     * Student sends a borrow request for a book or thesis
     */
    public function requestBorrow(Request $request)
    {
        $request->validate([
            'item_type' => 'required|string|in:book,thesis',
            'item_id' => 'required|integer',
        ]);

        $user = $request->user();

        // Determine item model
        $item = $request->item_type === 'book'
            ? Book::find($request->item_id)
            : Thesis::find($request->item_id);

        if (!$item) {
            return response()->json(['message' => 'Item not found'], 404);
        }

        // Prevent duplicate pending/active borrows
        $existing = Borrow::where('user_id', $user->id)
            ->where('item_type', $request->item_type)
            ->where('item_id', $item->id)
            ->whereIn('status', ['PENDING', 'APPROVED', 'BORROWED'])
            ->first();

        if ($existing) {
            return response()->json([
                'message' => 'You already have a pending or active borrow for this item.'
            ], 400);
        }

        $borrow = Borrow::create([
            'user_id'      => $user->id,
            'item_type'    => $request->item_type,
            'item_id'      => $item->id,
            'borrowDate'  => null,
            'dueDate'     => null,
            'returnDate'  => null,
            'status'       => 'PENDING',
        ]);

        return response()->json([
            'message' => 'Borrow request submitted for approval.',
            'borrow'  => $borrow
        ], 201);
    }

    /**
     * Approve borrow request (admin/librarian)
     */
    public function approveRequest($id)
    {
        $borrow = Borrow::findOrFail($id);

        if ($borrow->status !== 'PENDING') {
            return response()->json(['message' => 'Request already processed.'], 400);
        }

        $item = $borrow->item_type === 'book'
            ? Book::find($borrow->item_id)
            : Thesis::find($borrow->item_id);

        if (!$item || !$item->isAvailable) {
            return response()->json(['message' => 'Item is not available.'], 400);
        }

        $borrow->update([
            'status'       => 'APPROVED',
            'borrowDate'  => now(),
            'dueDate'     => now()->addDays(14),
        ]);

        $item->update(['isAvailable' => false]);

        return response()->json(['message' => 'Borrow request approved successfully.']);
    }

    /**
     * Reject a borrow request
     */
    public function rejectRequest($id)
    {
        $borrow = Borrow::findOrFail($id);

        if ($borrow->status !== 'PENDING') {
            return response()->json(['message' => 'Request already processed.'], 400);
        }

        $borrow->update(['status' => 'REJECTED']);

        return response()->json(['message' => 'Borrow request rejected.']);
    }

    /**
     * List all pending borrow requests (admin/librarian)
     */
    public function pendingRequests()
    {
        $user = auth()->user();

        if (!in_array($user->role, ['ADMIN', 'LIBRARIAN'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $pending = Borrow::with(['user', 'borrowable'])
            ->where('status', 'PENDING')
            ->orderByDesc('created_at')
            ->get();

        return response()->json($pending);
    }

    /**
     * Get the logged-in user's borrow history
     */
    public function userHistory()
    {
        $user = auth()->user();

        $borrows = Borrow::with('borrowable')
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->get();

        return response()->json($borrows);
    }

    /**
     * Admin/Librarian view of all borrows
     */
    public function allBorrows(Request $request)
    {
        $user = $request->user();

        if (!in_array($user->role, ['ADMIN', 'LIBRARIAN'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $query = Borrow::with(['user', 'borrowable'])
            ->orderByDesc('created_at');

        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        if ($request->has('item_type')) {
            $query->where('item_type', $request->item_type);
        }

        return response()->json($query->get());
    }

    /**
     * Mark an item as returned
     */
    public function returnItem($id)
    {
        $borrow = Borrow::findOrFail($id);

        if (!in_array($borrow->status, ['APPROVED', 'BORROWED'])) {
            return response()->json(['message' => 'Cannot return this item.'], 400);
        }

        $borrow->update([
            'returnDate' => now(),
            'status'      => 'RETURNED',
        ]);

        if ($borrow->item_type === 'book') {
            Book::where('id', $borrow->item_id)->update(['isAvailable' => true]);
        } else {
            Thesis::where('id', $borrow->item_id)->update(['isAvailable' => true]);
        }

        return response()->json(['message' => 'Item returned successfully.']);
    }
}
