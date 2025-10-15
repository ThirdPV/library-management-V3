<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Symfony\Component\Process\Process;
use Symfony\Component\Process\Exception\ProcessFailedException;

class DatabaseController extends Controller
{
    /**
     * Backup the database to an .sql file
     */
    public function backup(Request $request)
    {
        $user = $request->user();

        if (!in_array($user->role, ['ADMIN', 'LIBRARIAN'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $filename = 'backup_' . now()->format('Y_m_d_H_i_s') . '.sql';
        $backupPath = storage_path('app/backups/' . $filename);

        if (!is_dir(storage_path('app/backups'))) {
            mkdir(storage_path('app/backups'), 0755, true);
        }

        $dbHost = env('DB_HOST');
        $dbUser = env('DB_USERNAME');
        $dbPass = env('DB_PASSWORD');
        $dbName = env('DB_DATABASE');

        $process = new Process([
            'mysqldump',
            '--user=' . $dbUser,
            '--password=' . $dbPass,
            '--host=' . $dbHost,
            $dbName
        ]);

        $process->run();

        if (!$process->isSuccessful()) {
            throw new ProcessFailedException($process);
        }

        file_put_contents($backupPath, $process->getOutput());

        return response()->download($backupPath)->deleteFileAfterSend(true);
    }

    /**
     * Restore the database from uploaded SQL
     */
    public function restore(Request $request)
    {
        $user = $request->user();

        if (!in_array($user->role, ['ADMIN', 'LIBRARIAN'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'backup_file' => 'required|file|mimes:sql,txt|max:51200',
        ]);

        $file = $request->file('backup_file');
        $path = $file->getRealPath();

        $dbHost = env('DB_HOST');
        $dbUser = env('DB_USERNAME');
        $dbPass = env('DB_PASSWORD');
        $dbName = env('DB_DATABASE');

        $process = new Process([
            'mysql',
            '--user=' . $dbUser,
            '--password=' . $dbPass,
            '--host=' . $dbHost,
            $dbName
        ]);

        $process->setInput(file_get_contents($path));
        $process->run();

        if (!$process->isSuccessful()) {
            throw new ProcessFailedException($process);
        }

        return response()->json(['message' => '✅ Database restored successfully!']);
    }
}
