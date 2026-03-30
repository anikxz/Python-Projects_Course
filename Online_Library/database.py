import sqlite3
import os
from flask import g
from werkzeug.security import generate_password_hash

DATABASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'library.db')


def get_db():
    if 'db' not in g:
        g.db = sqlite3.connect(DATABASE)
        g.db.row_factory = sqlite3.Row
    return g.db


def close_db(e=None):
    db = g.pop('db', None)
    if db is not None:
        db.close()


def init_db():
    db = sqlite3.connect(DATABASE)
    db.row_factory = sqlite3.Row

    db.executescript('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            is_admin INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            category TEXT NOT NULL,
            cover_image TEXT,
            description TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            book_id INTEGER NOT NULL,
            rating INTEGER NOT NULL,
            comment TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id),
            FOREIGN KEY (book_id) REFERENCES books (id)
        );
    ''')

    if not db.execute('SELECT id FROM users WHERE username = ?', ('admin',)).fetchone():
        db.execute(
            'INSERT INTO users (username, email, password_hash, is_admin) VALUES (?, ?, ?, ?)',
            ('admin', 'admin@library.com', generate_password_hash('admin123'), 1)
        )

    if db.execute('SELECT COUNT(*) FROM books').fetchone()[0] == 0:
        sample_books = [
            ('The Great Gatsby', 'F. Scott Fitzgerald', 'Fiction',
             'https://via.placeholder.com/200x290/6366f1/ffffff?text=Gatsby',
             'A novel about the American Dream set in the roaring 1920s. Jay Gatsby throws lavish parties hoping to win back his lost love Daisy Buchanan.'),
            ('To Kill a Mockingbird', 'Harper Lee', 'Fiction',
             'https://via.placeholder.com/200x290/8b5cf6/ffffff?text=Mockingbird',
             'A powerful story of racial injustice and moral growth in the American South, seen through the eyes of young Scout Finch.'),
            ('1984', 'George Orwell', 'Dystopia',
             'https://via.placeholder.com/200x290/ef4444/ffffff?text=1984',
             'A chilling vision of a totalitarian future where Big Brother watches every move and independent thought is crushed.'),
            ('Brave New World', 'Aldous Huxley', 'Dystopia',
             'https://via.placeholder.com/200x290/f59e0b/ffffff?text=Brave+World',
             'A dystopian novel set in a futuristic World State where citizens are conditioned to be happy yet lack any real freedom.'),
            ('Clean Code', 'Robert C. Martin', 'Technology',
             'https://via.placeholder.com/200x290/10b981/ffffff?text=Clean+Code',
             'A handbook of agile software craftsmanship with practical advice on writing readable and maintainable code.'),
            ('The Pragmatic Programmer', 'David Thomas', 'Technology',
             'https://via.placeholder.com/200x290/06b6d4/ffffff?text=Pragmatic',
             'Essential guide for modern software developers covering best practices, tools, and professional habits.'),
            ('Sapiens', 'Yuval Noah Harari', 'Non-Fiction',
             'https://via.placeholder.com/200x290/ec4899/ffffff?text=Sapiens',
             'A brief history of humankind tracing our species from ancient foragers to the present-day masters of the planet.'),
            ('Atomic Habits', 'James Clear', 'Self-Help',
             'https://via.placeholder.com/200x290/14b8a6/ffffff?text=Atomic+Habits',
             'A proven framework for improving every day by building good habits and breaking bad ones through small consistent changes.'),
        ]
        for book in sample_books:
            db.execute(
                'INSERT INTO books (title, author, category, cover_image, description) VALUES (?, ?, ?, ?, ?)',
                book
            )

    db.commit()
    db.close()
