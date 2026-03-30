from flask import Flask, render_template, request, redirect, url_for, session, flash
from database import init_db, get_db, close_db
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
app.secret_key = 'online_library_secret_key_2026'
app.teardown_appcontext(close_db)

with app.app_context():
    init_db()


@app.route('/')
def index():
    db = get_db()
    search = request.args.get('search', '').strip()
    category = request.args.get('category', '').strip()

    query = 'SELECT * FROM books WHERE 1=1'
    params = []

    if search:
        query += ' AND (LOWER(title) LIKE ? OR LOWER(author) LIKE ?)'
        params.extend([f'%{search.lower()}%', f'%{search.lower()}%'])

    if category:
        query += ' AND category = ?'
        params.append(category)

    query += ' ORDER BY created_at DESC'

    books = db.execute(query, params).fetchall()
    categories = db.execute('SELECT DISTINCT category FROM books ORDER BY category').fetchall()

    return render_template('index.html', books=books, categories=categories,
                           search=search, selected_category=category)


@app.route('/book/<int:book_id>')
def book_detail(book_id):
    db = get_db()
    book = db.execute('SELECT * FROM books WHERE id = ?', (book_id,)).fetchone()

    if not book:
        flash('Book not found.', 'error')
        return redirect(url_for('index'))

    reviews = db.execute(
        '''SELECT r.*, u.username FROM reviews r
           JOIN users u ON r.user_id = u.id
           WHERE r.book_id = ? ORDER BY r.created_at DESC''',
        (book_id,)
    ).fetchall()

    avg_rating = None
    if reviews:
        avg_rating = round(sum(r['rating'] for r in reviews) / len(reviews), 1)

    user_reviewed = False
    if 'user_id' in session:
        user_reviewed = bool(db.execute(
            'SELECT id FROM reviews WHERE user_id = ? AND book_id = ?',
            (session['user_id'], book_id)
        ).fetchone())

    return render_template('book_detail.html', book=book, reviews=reviews,
                           avg_rating=avg_rating, user_reviewed=user_reviewed)


@app.route('/book/<int:book_id>/review', methods=['POST'])
def add_review(book_id):
    if 'user_id' not in session:
        flash('Please login to write a review.', 'error')
        return redirect(url_for('login'))

    comment = request.form.get('comment', '').strip()
    rating = request.form.get('rating', '').strip()

    if not comment:
        flash('Review comment cannot be empty.', 'error')
        return redirect(url_for('book_detail', book_id=book_id))

    try:
        rating = int(rating)
        if rating < 1 or rating > 5:
            raise ValueError
    except ValueError:
        flash('Please select a rating between 1 and 5.', 'error')
        return redirect(url_for('book_detail', book_id=book_id))

    db = get_db()

    if db.execute('SELECT id FROM reviews WHERE user_id = ? AND book_id = ?',
                  (session['user_id'], book_id)).fetchone():
        flash('You have already reviewed this book.', 'error')
        return redirect(url_for('book_detail', book_id=book_id))

    db.execute(
        'INSERT INTO reviews (user_id, book_id, rating, comment) VALUES (?, ?, ?, ?)',
        (session['user_id'], book_id, rating, comment)
    )
    db.commit()
    flash('Your review has been posted!', 'success')
    return redirect(url_for('book_detail', book_id=book_id))


@app.route('/register', methods=['GET', 'POST'])
def register():
    if 'user_id' in session:
        return redirect(url_for('index'))

    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        email = request.form.get('email', '').strip()
        password = request.form.get('password', '').strip()
        confirm = request.form.get('confirm_password', '').strip()

        if not username or not email or not password or not confirm:
            flash('All fields are required.', 'error')
            return render_template('register.html')

        if len(username) < 3:
            flash('Username must be at least 3 characters.', 'error')
            return render_template('register.html')

        if len(password) < 6:
            flash('Password must be at least 6 characters.', 'error')
            return render_template('register.html')

        if password != confirm:
            flash('Passwords do not match.', 'error')
            return render_template('register.html')

        db = get_db()

        if db.execute('SELECT id FROM users WHERE username = ?', (username,)).fetchone():
            flash('Username already taken.', 'error')
            return render_template('register.html')

        if db.execute('SELECT id FROM users WHERE email = ?', (email,)).fetchone():
            flash('Email already registered.', 'error')
            return render_template('register.html')

        db.execute(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            (username, email, generate_password_hash(password))
        )
        db.commit()
        flash('Account created successfully! Please login.', 'success')
        return redirect(url_for('login'))

    return render_template('register.html')


@app.route('/login', methods=['GET', 'POST'])
def login():
    if 'user_id' in session:
        return redirect(url_for('index'))

    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        password = request.form.get('password', '').strip()

        if not username or not password:
            flash('All fields are required.', 'error')
            return render_template('login.html')

        db = get_db()
        user = db.execute('SELECT * FROM users WHERE username = ?', (username,)).fetchone()

        if not user or not check_password_hash(user['password_hash'], password):
            flash('Invalid username or password.', 'error')
            return render_template('login.html')

        session['user_id'] = user['id']
        session['username'] = user['username']
        session['is_admin'] = bool(user['is_admin'])
        flash(f'Welcome back, {user["username"]}!', 'success')
        return redirect(url_for('index'))

    return render_template('login.html')


@app.route('/logout')
def logout():
    session.clear()
    flash('You have been logged out.', 'success')
    return redirect(url_for('index'))


@app.route('/admin/add_book', methods=['GET', 'POST'])
def add_book():
    if not session.get('is_admin'):
        flash('Admin access required.', 'error')
        return redirect(url_for('index'))

    if request.method == 'POST':
        title = request.form.get('title', '').strip()
        author = request.form.get('author', '').strip()
        category = request.form.get('category', '').strip()
        cover_image = request.form.get('cover_image', '').strip()
        description = request.form.get('description', '').strip()

        if not title or not author or not category or not description:
            flash('Title, Author, Category and Description are required.', 'error')
            return render_template('add_book.html')

        db = get_db()
        db.execute(
            'INSERT INTO books (title, author, category, cover_image, description) VALUES (?, ?, ?, ?, ?)',
            (title, author, category, cover_image or None, description)
        )
        db.commit()
        flash(f'"{title}" has been added to the library!', 'success')
        return redirect(url_for('index'))

    return render_template('add_book.html')


@app.route('/admin/delete_book/<int:book_id>', methods=['POST'])
def delete_book(book_id):
    if not session.get('is_admin'):
        flash('Admin access required.', 'error')
        return redirect(url_for('index'))

    db = get_db()
    db.execute('DELETE FROM reviews WHERE book_id = ?', (book_id,))
    db.execute('DELETE FROM books WHERE id = ?', (book_id,))
    db.commit()
    flash('Book deleted successfully.', 'success')
    return redirect(url_for('index'))


if __name__ == '__main__':
    app.run(debug=True)
