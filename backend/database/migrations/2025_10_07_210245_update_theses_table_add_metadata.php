<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('theses', function (Blueprint $table) {
            if (!Schema::hasColumn('theses', 'title')) {
                $table->string('title')->after('id');
            }
            if (!Schema::hasColumn('theses', 'studentAuthor')) {
                $table->string('studentAuthor')->nullable();
            }
            if (!Schema::hasColumn('theses', 'supervisor')) {
                $table->string('supervisor')->nullable();
            }
            if (!Schema::hasColumn('theses', 'company')) {
                $table->string('company')->nullable();
            }
            if (!Schema::hasColumn('theses', 'department')) {
                $table->string('department')->nullable();
            }
            if (!Schema::hasColumn('theses', 'abstract')) {
                $table->text('abstract')->nullable();
            }
            if (!Schema::hasColumn('theses', 'keywords')) {
                $table->string('keywords')->nullable();
            }
            if (!Schema::hasColumn('theses', 'year')) {
                $table->integer('year')->nullable();
            }
            if (!Schema::hasColumn('theses', 'developmentTool')) {
                $table->string('developmentTool')->nullable();
            }
            if (!Schema::hasColumn('theses', 'file_path')) {
                $table->string('file_path')->nullable();
            }
            if (!Schema::hasColumn('theses', 'isAvailable')) {
                $table->boolean('isAvailable')->default(true);
            }
        });
    }

    public function down(): void
    {
        Schema::table('theses', function (Blueprint $table) {
            $table->dropColumn([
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
            ]);
        });
    }
};
