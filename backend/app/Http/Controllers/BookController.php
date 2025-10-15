<?php

namespace App\Http\Controllers;

use App\Models\Book;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BookController extends Controller
{
    public function index(Request $request)
    {
        $query = Book::query();

        if ($request->filled('q')) {
            $q = $request->q;
            $query->where(function ($qb) use ($q) {
                $qb->where('title', 'like', "%$q%")
                    ->orWhere('author', 'like', "%$q%")
                    ->orWhere('category', 'like', "%$q%");
            });
        }

        return response()->json($query->paginate(20));
    }

    public function store(Request $request)
    {
        $user = $request->user();
        if (! $user->isLibrarianOrAdmin()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $data = $request->validate([
            'title' => 'required|string|max:255',
            'author' => 'nullable|string|max:255',
            'category' => 'nullable|string|max:255',
            'year' => 'nullable|digits:4|integer',
            'isAvailable' => 'sometimes|boolean'
        ]);

        $data['isAvailable'] = $data['isAvailable'] ?? true;
        $book = Book::create($data);

        return response()->json($book, 201);
    }

    public function show($id)
    {
        $book = Book::findOrFail($id);
        return response()->json($book);
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();
        if (! $user->isLibrarianOrAdmin()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $book = Book::findOrFail($id);
        $data = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'author' => 'nullable|string|max:255',
            'category' => 'nullable|string|max:255',
            'year' => 'nullable|digits:4|integer',
            'isAvailable' => 'sometimes|boolean'
        ]);

        $book->update($data);
        return response()->json($book);
    }

    public function updateAvailability(Request $request, $id)
    {
        $user = $request->user();
        if (! $user->isLibrarianOrAdmin()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $book = Book::findOrFail($id);
        $data = $request->validate([
            'isAvailable' => 'required|boolean',
        ]);

        $book->update($data);
        return response()->json($book);
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        if (! $user->isLibrarianOrAdmin()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        Book::findOrFail($id)->delete();
        return response()->json(null, 204);
    }

    // public function stats()
    // {
    //     $mostBorrowed = DB::table('borrows')
    //         ->select('item_id', DB::raw('count(*) as total'))
    //         ->where('item_type', 'book')
    //         ->groupBy('item_id')
    //         ->orderByDesc('total')
    //         ->take(5)
    //         ->get()
    //         ->map(function ($item) {
    //             $book = \App\Models\Book::find($item->item_id);
    //             return [
    //                 'title' => $book->title ?? 'Unknown',
    //                 'author' => $book->author ?? '',
    //                 'borrow_count' => $item->total,
    //             ];
    //         });

    //     $totalBooks = \App\Models\Book::count();
    //     $availableBooks = \App\Models\Book::where('isAvailable', true)->count();
    //     $availabilityRate = $totalBooks > 0 ? round(($availableBooks / $totalBooks) * 100, 2) : 0;

    //     return response()->json([
    //         'mostBorrowed' => $mostBorrowed,
    //         'availabilityRate' => $availabilityRate,
    //     ]);
    // }
    public function stats()
    {
        // Get availability rate
        $totalBooks = \App\Models\Book::count();
        $availableBooks = \App\Models\Book::where('isAvailable', true)->count();
        $availabilityRate = $totalBooks > 0
            ? round(($availableBooks / $totalBooks) * 100, 2)
            : 0;

        // Get most borrowed books
        $mostBorrowed = \App\Models\Borrow::where('item_type', 'book')
            ->selectRaw('item_id, COUNT(*) as borrow_count')
            ->groupBy('item_id')
            ->orderByDesc('borrow_count')
            ->take(10)
            ->get()
            ->map(function ($borrow) {
                $book = \App\Models\Book::find($borrow->item_id);
                return [
                    'title' => $book ? $book->title : 'Unknown Book',
                    'borrow_count' => $borrow->borrow_count,
                ];
            });

        return response()->json([
            'availabilityRate' => $availabilityRate,
            'mostBorrowed' => $mostBorrowed,
        ]);
    }
}
