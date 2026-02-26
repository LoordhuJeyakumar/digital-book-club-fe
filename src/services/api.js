// Central API service — single source of truth for all network requests.
// Change BASE_URL to point at your deployed backend.
const BASE_URL = 'https://digital-book-club.onrender.com';

// ─── Core Fetch Wrapper ───────────────────────────────────────────────────────

async function request(path, options = {}) {
    const token = localStorage.getItem('access_token');
    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const response = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers,
    });

    // 204 No Content — return null (delete operations)
    if (response.status === 204) return null;

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        // FastAPI validation errors come as { detail: [...] }
        const message =
            Array.isArray(data?.detail)
                ? data.detail.map((e) => e.msg).join(', ')
                : data?.detail || `Error ${response.status}`;
        throw new Error(message);
    }

    return data;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const auth = {
    register: (email, password, role = 'member') =>
        request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password, role }),
        }),

    login: (email, password) =>
        request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),

    googleLoginUrl: () => `${BASE_URL}/auth/google/login`,

    googleCallback: (code) =>
        request(`/auth/google/callback?code=${encodeURIComponent(code)}`),
};

// ─── Books ────────────────────────────────────────────────────────────────────

export const books = {
    getAll: () => request('/books/'),

    getById: (bookId) => request(`/books/${bookId}`),

    create: (bookData) =>
        request('/books/', { method: 'POST', body: JSON.stringify(bookData) }),

    update: (bookId, bookData) =>
        request(`/books/${bookId}`, { method: 'PUT', body: JSON.stringify(bookData) }),

    remove: (bookId) =>
        request(`/books/${bookId}`, { method: 'DELETE' }),
};

// ─── Reviews ──────────────────────────────────────────────────────────────────

export const reviews = {
    getForBook: (bookId) => request(`/reviews/book/${bookId}`),

    create: (rating, bookId, comment = null) =>
        request('/reviews/', {
            method: 'POST',
            body: JSON.stringify({ rating, book_id: bookId, comment }),
        }),

    remove: (reviewId) =>
        request(`/reviews/${reviewId}`, { method: 'DELETE' }),

    toggleFavorite: (bookId) =>
        request(`/reviews/favorite/${bookId}`, { method: 'POST' }),
};

// ─── Bookings ─────────────────────────────────────────────────────────────────

export const bookings = {
    borrow: (bookId) =>
        request('/bookings/', {
            method: 'POST',
            body: JSON.stringify({ book_id: bookId }),
        }),

    returnBook: (bookingId) =>
        request(`/bookings/${bookingId}/return`, { method: 'POST' }),

    myBookings: () => request('/bookings/me'),
};

// ─── General ──────────────────────────────────────────────────────────────────

export const general = {
    getHome: () => request('/'),
};
