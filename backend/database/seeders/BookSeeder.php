<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Book;

class BookSeeder extends Seeder
{
    public function run(): void
    {
        Book::truncate(); // clears old data

        $books = [
            ['title' => 'Introduction to Algorithms', 'author' => 'Thomas H. Cormen', 'category' => 'Computer Science', 'year' => 2009, 'isAvailable' => true],
            ['title' => 'Clean Code', 'author' => 'Robert C. Martin', 'category' => 'Software Engineering', 'year' => 2008, 'isAvailable' => true],
            ['title' => 'The Pragmatic Programmer', 'author' => 'Andrew Hunt', 'category' => 'Programming', 'year' => 1999, 'isAvailable' => true],
            ['title' => 'Design Patterns', 'author' => 'Erich Gamma', 'category' => 'Software Design', 'year' => 1994, 'isAvailable' => true],
            ['title' => 'Artificial Intelligence: A Modern Approach', 'author' => 'Stuart Russell', 'category' => 'AI', 'year' => 2021, 'isAvailable' => true],
            ['title' => 'Structure and Interpretation of Computer Programs', 'author' => 'Harold Abelson', 'category' => 'Computer Science', 'year' => 1996, 'isAvailable' => true],
            ['title' => 'Refactoring', 'author' => 'Martin Fowler', 'category' => 'Software Engineering', 'year' => 2018, 'isAvailable' => true],
            ['title' => 'You Don’t Know JS', 'author' => 'Kyle Simpson', 'category' => 'Programming', 'year' => 2015, 'isAvailable' => true],
            ['title' => 'The Mythical Man-Month', 'author' => 'Frederick P. Brooks Jr.', 'category' => 'Software Engineering', 'year' => 1975, 'isAvailable' => true],
            ['title' => 'Deep Learning', 'author' => 'Ian Goodfellow', 'category' => 'AI', 'year' => 2016, 'isAvailable' => true],
            ['title' => 'Code Complete', 'author' => 'Steve McConnell', 'category' => 'Software Development', 'year' => 2004, 'isAvailable' => true],
            ['title' => 'Introduction to the Theory of Computation', 'author' => 'Michael Sipser', 'category' => 'Computer Science', 'year' => 2012, 'isAvailable' => true],
            ['title' => 'The Clean Coder', 'author' => 'Robert C. Martin', 'category' => 'Software Engineering', 'year' => 2011, 'isAvailable' => true],
            ['title' => 'Continuous Delivery', 'author' => 'Jez Humble', 'category' => 'DevOps', 'year' => 2010, 'isAvailable' => true],
            ['title' => 'Python Crash Course', 'author' => 'Eric Matthes', 'category' => 'Programming', 'year' => 2019, 'isAvailable' => true]
        ];

        foreach ($books as $book) {
            Book::create($book);
        }
    }
}
