================================================================================
  CONSCIOUSNESS JOURNAL — BACKEND GUIDE (for backend developers)
================================================================================

WHAT IS THIS PROJECT?
---------------------
This is a website called "Consciousness" — a quiet editorial journal about
consciousness, intelligence, and inner life.

Right now the site is STATIC (HTML, CSS, JavaScript only).
All content is hard-coded in HTML files.
Your job is to build the BACKEND so content and features work for real users.


WHAT THE FRONTEND ALREADY HAS (do not rebuild these in backend)
----------------------------------------------------------------
- All page design and layout (home, articles, e-books, discourses, quotes, etc.)
- Navigation, fonts, dark theme, animations
- Files are in this folder:
    index.html
    articles.html, ebooks.html, discourses.html, quotes.html
    self-reflection.html, community.html
    cultural-intelligence.html, applied-knowledge.html
    css/styles.css
    js/main.js

The frontend developer will later connect your APIs to these pages.


================================================================================
  WHAT YOU NEED TO BUILD IN THE BACKEND
================================================================================


1) NEWSLETTER / COMMUNITY SIGNUP (HIGH PRIORITY)
------------------------------------------------
Where it appears on site:
  - Home page (bottom section "Join the session community")
  - community.html

What happens now:
  - User enters email and clicks "Join Community"
  - JavaScript only shows "Thank you" — nothing is saved

What you must build:
  - API: POST /api/newsletter/subscribe
    Body: { "email": "user@example.com" }
  - Save email in database
  - Check email is valid format
  - Do not allow duplicate emails (or handle quietly)
  - Send welcome email (optional but nice)
  - Support unsubscribe (link in emails → POST or GET /api/newsletter/unsubscribe)

Suggested database table: newsletter_subscribers
  - id
  - email (unique)
  - subscribed_at
  - is_active (true/false)
  - unsubscribe_token (random string for unsubscribe links)


2) ARTICLES (HIGH PRIORITY)
---------------------------
Where it appears on site:
  - Home page (4 featured articles)
  - articles.html (full list)

What happens now:
  - Article title, summary, read time are written in HTML

What you must build:
  - Store articles in database
  - API: GET /api/articles          → list all (for articles page)
  - API: GET /api/articles/:slug    → one full article (for article detail page)
  - API: POST/PUT/DELETE /api/articles  → admin only (create/edit/delete)

Each article should have:
  - slug (URL-friendly name, e.g. "self-reflection")
  - title
  - short summary (for cards on home page)
  - full body content (HTML or Markdown)
  - read_time_minutes (e.g. 8)
  - is_featured (show on home page or not)
  - published_at
  - category (optional: consciousness, psychology, society, etc.)

Suggested database table: articles


3) E-BOOKS (MEDIUM PRIORITY)
----------------------------
Where it appears on site:
  - Home page (4 book cards)
  - ebooks.html

What happens now:
  - "Download" button shows an alert — no real file

What you must build:
  - Store e-book info in database
  - Upload PDF files to cloud storage (AWS S3, Cloudflare R2, etc.)
  - API: GET /api/ebooks              → list all books
  - API: GET /api/ebooks/:id/download → return secure download URL (signed URL)

Each e-book should have:
  - title
  - subtitle / series label (e.g. "Essays I")
  - description (optional)
  - pdf_file_url (stored in cloud, not on your server disk if possible)
  - cover_image_url (optional)

Suggested database table: ebooks


4) DISCOURSES / AUDIO SESSIONS (MEDIUM PRIORITY)
------------------------------------------------
Where it appears on site:
  - Home page (list: title, category, duration, "Listen")
  - discourses.html

What happens now:
  - Clicking "Listen" does nothing real

What you must build:
  - Store discourse metadata in database
  - Upload audio files (MP3) to cloud storage
  - API: GET /api/discourses           → list all
  - API: GET /api/discourses/:id       → one item with stream URL
  - API: GET /api/discourses/:id/stream → audio file (or signed URL)

Each discourse should have:
  - title
  - category (e.g. Consciousness, Society, Psychology)
  - duration_minutes
  - audio_file_url
  - sort_order (01, 02, 03...)
  - published_at

Suggested database table: discourses


5) QUOTES (LOW PRIORITY — can stay static at first)
---------------------------------------------------
Where it appears on site:
  - Home page and quotes.html

What you can build (optional):
  - API: GET /api/quotes  → list quotes
  - Admin can add/edit/delete quotes

Each quote:
  - text
  - author (optional)
  - is_featured

Suggested database table: quotes


6) STATIC PAGES CONTENT (LOW PRIORITY — optional CMS)
-----------------------------------------------------
Pages: cultural-intelligence.html, applied-knowledge.html, self-reflection.html

These are long text pages. You can either:
  - Leave them as HTML edited by frontend, OR
  - Add a simple "pages" API: GET /api/pages/:slug


7) CONTACT EMAIL (LOW PRIORITY)
-------------------------------
Footer has: mailto:hello@consciousness.journal

Optional backend:
  - POST /api/contact  { name, email, message }
  - Send email to admin inbox
  - Rate limit to stop spam


================================================================================
  ADMIN PANEL (RECOMMENDED)
================================================================================

Someone needs to add articles, upload PDFs, upload audio without touching code.

Build a simple admin area (protected by login):
  - Login: email + password (JWT or session)
  - Manage articles (create, edit, publish, delete)
  - Manage e-books (upload PDF)
  - Manage discourses (upload audio)
  - Manage newsletter list (view subscribers, export CSV)
  - Manage quotes (optional)

Only trusted users should access admin routes.


================================================================================
  SUGGESTED API LIST (SUMMARY)
================================================================================

PUBLIC (no login):
  POST   /api/newsletter/subscribe
  POST   /api/newsletter/unsubscribe
  GET    /api/articles
  GET    /api/articles/:slug
  GET    /api/ebooks
  GET    /api/ebooks/:id/download
  GET    /api/discourses
  GET    /api/discourses/:id
  GET    /api/quotes
  POST   /api/contact          (optional)

ADMIN (login required):
  POST   /api/admin/login
  CRUD   /api/admin/articles
  CRUD   /api/admin/ebooks
  CRUD   /api/admin/discourses
  CRUD   /api/admin/quotes
  GET    /api/admin/subscribers


================================================================================
  TECH NOTES (helpful, not strict rules)
================================================================================

Database:
  - PostgreSQL or MySQL is fine for structured content
  - MongoDB is OK if your team prefers it

File storage:
  - Do NOT store large PDFs/audio on app server
  - Use S3, R2, or similar + signed URLs for downloads

Email service (for newsletter):
  - SendGrid, Mailchimp API, Resend, or Amazon SES

Security basics:
  - Validate all inputs
  - Use HTTPS in production
  - Rate limit subscribe and contact endpoints
  - Hash admin passwords (bcrypt)
  - CORS: allow only your frontend domain

Environment variables you will need:
  - DATABASE_URL
  - JWT_SECRET (for admin)
  - EMAIL_API_KEY
  - STORAGE_BUCKET + keys (for PDFs and audio)
  - FRONTEND_URL (for CORS)


================================================================================
  HOW FRONTEND WILL USE YOUR API (for your planning)
================================================================================

Example — newsletter form (community.html / index.html):

  User submits email
    → JavaScript sends: POST /api/newsletter/subscribe
    → On success: show "Thank you"
    → On error: show "Something went wrong"

Example — articles page:

  Page loads
    → JavaScript calls: GET /api/articles
    → Builds HTML cards from JSON response

Example — e-book download:

  User clicks Download
    → JavaScript calls: GET /api/ebooks/1/download
    → Backend returns temporary URL
    → Browser opens or downloads PDF


================================================================================
  CURRENT SAMPLE CONTENT (for seeding database)
================================================================================

Articles (4):
  1. What Does It Mean To Self Reflection? — 8 min — slug: self-reflection
  2. Can Thought Understand Itself? — 6 min — slug: thought-understands-itself
  3. Intelligence Beyond Intellect — 9 min — slug: intelligence-beyond-intellect
  4. The Nature Of Psychological Time — 7 min — slug: psychological-time

E-Books (4):
  1. On The Inward Life (Essays I)
  2. Attention & Action (Essays II)
  3. The Quiet Mind (A Reader)
  4. Notes On Freedom (Fragments)

Discourses (3):
  1. The Ground Of Being — Consciousness — 42 min
  2. Order Without Authority — Society — 55 min
  3. On Fear — Psychology — 38 min

Quotes (3):
  - "The old, repetitive, habitual is a dead thing."
  - "Truth is a pathless land."
  - "Freedom is at the very beginning, not at the end."


================================================================================
  BUILD ORDER (suggested)
================================================================================

  Phase 1: Database setup + seed sample data
  Phase 2: Newsletter subscribe API + email storage
  Phase 3: Articles API (read public, write admin)
  Phase 4: E-books upload + download API
  Phase 5: Discourses audio + list/stream API
  Phase 6: Admin login + dashboard
  Phase 7: Quotes + contact (if needed)

================================================================================
  QUESTIONS?
================================================================================

Talk to the frontend developer about:
  - Exact API response JSON format (they need consistent field names)
  - Base URL for API (e.g. https://api.consciousness.journal)
  - Whether site will stay static HTML or move to React later

================================================================================
  END OF DOCUMENT
================================================================================
