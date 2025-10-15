<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;

class UserController extends Controller
{
    public function index()
    {
        return response()->json(['data' => User::all()]);
    }

    public function updateRole(Request $request, $id)
    {
        $user = $request->user();

        if (! $user->isAdmin()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $data = $request->validate([
            'role' => 'required|in:STUDENT,LIBRARIAN,ADMIN',
        ]);

        $target = User::findOrFail($id);
        $target->role = $data['role'];
        $target->save();

        return response()->json($target);
    }
    public function show(Request $request, $id)
    {
        $user = $request->user();

        if (! $user->isAdmin()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $target = User::find($id);

        if (! $target) {
            return response()->json(['message' => 'User not found'], 404);
        }

        return response()->json($target);
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();

        if (! $user->isAdmin()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $target = User::find($id);

        if (! $target) {
            return response()->json(['message' => 'User not found'], 404);
        }

        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $target->id,
            'password' => 'nullable|string|min:6',
            'role' => 'sometimes|in:STUDENT,LIBRARIAN,ADMIN',
        ]);

        if (!empty($data['password'])) {
            $data['password'] = bcrypt($data['password']);
        } else {
            unset($data['password']);
        }

        $target->update($data);

        return response()->json([
            'message' => 'User updated successfully',
            'user' => $target,
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();

        if (! $user->isAdmin()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $target = User::findOrFail($id);

        if ($target->id === $user->id) {
            return response()->json(['message' => 'Cannot delete your own account'], 400);
        }

        $target->delete();

        return response()->json(['message' => 'User deleted successfully']);
    }

    public function createStudent(Request $request)
    {
        $user = $request->user();

        if (! $user->isLibrarianOrAdmin()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6',
            'registration_id' => 'required|string|max:50',
        ]);

        $data['password'] = bcrypt($data['password']);
        $data['role'] = 'STUDENT';

        $student = User::create($data);

        return response()->json($student, 201);
    }
}
