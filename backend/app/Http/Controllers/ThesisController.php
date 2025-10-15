<?php

namespace App\Http\Controllers;

use App\Models\Thesis;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ThesisController extends Controller
{
    public function index(Request $request)
    {
        $query = Thesis::query();

        // 🔍 General search
        if ($request->filled('q')) {
            $q = $request->q;
            $query->where(function ($qb) use ($q) {
                $qb->where('title', 'like', "%$q%")
                    ->orWhere('studentAuthor', 'like', "%$q%")
                    ->orWhere('supervisor', 'like', "%$q%")
                    ->orWhere('company', 'like', "%$q%")
                    ->orWhere('department', 'like', "%$q%")
                    ->orWhere('keywords', 'like', "%$q%")
                    ->orWhere('developmentTool', 'like', "%$q%");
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
            'studentAuthor' => 'required|string|max:255',
            'supervisor' => 'nullable|string|max:255',
            'company' => 'nullable|string|max:255',
            'department' => 'nullable|string|max:255',
            'abstract' => 'nullable|string',
            'keywords' => 'nullable|string',
            'year' => 'nullable|digits:4|integer',
            'developmentTool' => 'nullable|string|max:255',
            'isAvailable' => 'sometimes|boolean',
            'file' => 'nullable|file|mimes:pdf|max:10240' // max 10MB
        ]);

        // 🗂 Upload PDF file if provided
        if ($request->hasFile('file')) {
            $path = $request->file('file')->store('theses', 'public');
            $data['file_path'] = $path;
        }

        $data['isAvailable'] = $data['isAvailable'] ?? true;
        $thesis = Thesis::create($data);

        return response()->json($thesis, 201);
    }

    public function show(Request $request, $id)
    {
        $thesis = Thesis::findOrFail($id);

        // 🔒 Only allow students (and above) to access
        $user = $request->user();
        if ($user->role === 'STUDENT' || $user->isLibrarianOrAdmin()) {
            return response()->json($thesis);
        }
        return response()->json(['message' => 'Access denied'], 403);
    }

    public function download($id)
    {
        $thesis = Thesis::findOrFail($id);

        if (!$thesis->file_path || !Storage::disk('public')->exists($thesis->file_path)) {
            return response()->json(['message' => 'File not found'], 404);
        }

        return response()->download(storage_path('app/public/' . $thesis->file_path));
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();
        if (! $user->isLibrarianOrAdmin()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $thesis = Thesis::findOrFail($id);
        $data = $request->validate([
            'title' => 'sometimes|string|max:255',
            'studentAuthor' => 'sometimes|string|max:255',
            'supervisor' => 'nullable|string|max:255',
            'company' => 'nullable|string|max:255',
            'department' => 'nullable|string|max:255',
            'abstract' => 'nullable|string',
            'keywords' => 'nullable|string',
            'year' => 'nullable|digits:4|integer',
            'developmentTool' => 'nullable|string|max:255',
            'isAvailable' => 'sometimes|boolean',
            'file' => 'nullable|file|mimes:pdf|max:10240'
        ]);

        if ($request->hasFile('file')) {
            if ($thesis->file_path) {
                Storage::disk('public')->delete($thesis->file_path);
            }
            $path = $request->file('file')->store('theses', 'public');
            $data['file_path'] = $path;
        }

        $thesis->update($data);
        return response()->json($thesis);
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        if (! $user->isLibrarianOrAdmin()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $thesis = Thesis::findOrFail($id);
        if ($thesis->file_path) {
            Storage::disk('public')->delete($thesis->file_path);
        }
        $thesis->delete();

        return response()->json(null, 204);
    }

    public function search(Request $request)
    {
        $query = Thesis::query();

        if ($request->filled('studentAuthor')) {
            $query->where('studentAuthor', 'like', '%' . $request->studentAuthor . '%');
        }
        if ($request->filled('company')) {
            $query->where('company', 'like', '%' . $request->company . '%');
        }
        if ($request->filled('department')) {
            $query->where('department', 'like', '%' . $request->department . '%');
        }
        if ($request->filled('developmentTool')) {
            $query->where('developmentTool', 'like', '%' . $request->developmentTool . '%');
        }
        if ($request->filled('keyword')) {
            $query->where('keywords', 'like', '%' . $request->keyword . '%');
        }
        if ($request->filled('year')) {
            $query->where('year', $request->year);
        }

        return response()->json($query->paginate(20));
    }
}
