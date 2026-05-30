# Backend Implementation Plan: Consciousness Journal

## Overview
Build backend APIs to connect static HTML frontend with database. Site transforms from static HTML to dynamic content platform.

**Framework:** Node.js + Express  
**Database:** PostgreSQL (local dev + cloud production)  
**ORM:** Prisma  
**Architecture:** Database-agnostic (change only `DATABASE_URL` for cloud)

---

## Phase 1: Infrastructure & Database (CRITICAL)
**Goal:** Set up foundation for all other features  
**Est. Time:** 2-3 days

### 1.1 Project Setup
- [ ] Create Node.js project: `npm init -y`
- [ ] Install dependencies:
  ```bash
  npm install express cors dotenv joi bcryptjs jsonwebtoken
  npm install --save-dev prisma @prisma/client nodemon
  ```
- [ ] Initialize Prisma: `npx prisma init`
  - Creates `prisma/schema.prisma`
  - Creates `.env` (add to `.gitignore`)
- [ ] Create folder structure:
  ```
  project/
  ├── src/
  │   ├── routes/
  │   ├── controllers/
  │   ├── models/
  │   ├── middleware/
  │   ├── utils/
  │   └── server.js
  ├── prisma/
  │   ├── schema.prisma
  │   ├── migrations/
  │   └── seed.js
  ├── .env.example
  ├── .gitignore
  ├── package.json
  └── README.md
  ```

### 1.2 Database Schema (Prisma)

Edit `prisma/schema.prisma`:

```prisma
// prisma/schema.prisma

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Article {
  id              Int     @id @default(autoincrement())
  slug            String  @unique
  title           String
  summary         String
  body            String
  readTimeMinutes Int
  isFeatured      Boolean @default(false)
  category        String?
  publishedAt     DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@index([slug])
  @@index([publishedAt])
}

model Newsletter {
  id               Int     @id @default(autoincrement())
  email            String  @unique
  subscribedAt     DateTime @default(now())
  isActive         Boolean @default(true)
  unsubscribeToken String  @unique
  createdAt        DateTime @default(now())

  @@index([email])
}

model AdminUser {
  id           Int     @id @default(autoincrement())
  email        String  @unique
  passwordHash String
  role         String  @default("editor")
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([email])
}

model Ebook {
  id            Int     @id @default(autoincrement())
  title         String
  subtitle      String?
  description   String?
  pdfFileUrl    String
  coverImageUrl String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model Discourse {
  id              Int     @id @default(autoincrement())
  title           String
  category        String
  durationMinutes Int
  audioFileUrl    String
  sortOrder       Int
  publishedAt     DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@index([sortOrder])
}

model Quote {
  id         Int     @id @default(autoincrement())
  text       String
  author     String?
  isFeatured Boolean @default(false)
  createdAt  DateTime @default(now())
}
```

### 1.3 Create Initial Migration

```bash
# This creates local PostgreSQL with schema
npx prisma migrate dev --name init

# File created: prisma/migrations/20250528_init/migration.sql
# (Version controlled in Git)
```

### 1.4 Seed Sample Data

Create `prisma/seed.js`:

```javascript
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.article.createMany({
    data: [
      {
        slug: 'self-reflection',
        title: 'What Does It Mean To Self Reflection?',
        summary: 'Exploring the nature of self-awareness and introspection.',
        body: '<p>Full article content...</p>',
        readTimeMinutes: 8,
        isFeatured: true,
        category: 'consciousness',
        publishedAt: new Date('2024-01-15'),
      },
      {
        slug: 'thought-understands-itself',
        title: 'Can Thought Understand Itself?',
        summary: 'Investigating how cognition reflects on its own processes.',
        body: '<p>Full article content...</p>',
        readTimeMinutes: 6,
        isFeatured: true,
        category: 'psychology',
        publishedAt: new Date('2024-01-20'),
      },
      {
        slug: 'intelligence-beyond-intellect',
        title: 'Intelligence Beyond Intellect',
        summary: 'Exploring dimensions of intelligence beyond raw cognitive ability.',
        body: '<p>Full article content...</p>',
        readTimeMinutes: 9,
        isFeatured: false,
        category: 'consciousness',
        publishedAt: new Date('2024-02-01'),
      },
      {
        slug: 'psychological-time',
        title: 'The Nature Of Psychological Time',
        summary: 'Understanding how subjective time differs from physical time.',
        body: '<p>Full article content...</p>',
        readTimeMinutes: 7,
        isFeatured: false,
        category: 'psychology',
        publishedAt: new Date('2024-02-10'),
      },
    ],
  });

  await prisma.ebook.createMany({
    data: [
      {
        title: 'On The Inward Life',
        subtitle: 'Essays I',
        description: 'A collection of essays exploring inner consciousness.',
        pdfFileUrl: 'https://s3.amazonaws.com/ebooks/inward-life.pdf',
      },
      {
        title: 'Attention & Action',
        subtitle: 'Essays II',
        description: 'Essays on attention and its relationship to action.',
        pdfFileUrl: 'https://s3.amazonaws.com/ebooks/attention-action.pdf',
      },
      {
        title: 'The Quiet Mind',
        subtitle: 'A Reader',
        description: 'A curated reader on the quiet mind.',
        pdfFileUrl: 'https://s3.amazonaws.com/ebooks/quiet-mind.pdf',
      },
      {
        title: 'Notes On Freedom',
        subtitle: 'Fragments',
        description: 'Fragmented thoughts on freedom and liberation.',
        pdfFileUrl: 'https://s3.amazonaws.com/ebooks/freedom-notes.pdf',
      },
    ],
  });

  await prisma.discourse.createMany({
    data: [
      {
        title: 'The Ground Of Being',
        category: 'Consciousness',
        durationMinutes: 42,
        audioFileUrl: 'https://s3.amazonaws.com/audio/ground-of-being.mp3',
        sortOrder: 1,
        publishedAt: new Date('2024-01-10'),
      },
      {
        title: 'Order Without Authority',
        category: 'Society',
        durationMinutes: 55,
        audioFileUrl: 'https://s3.amazonaws.com/audio/order-without-authority.mp3',
        sortOrder: 2,
        publishedAt: new Date('2024-02-05'),
      },
      {
        title: 'On Fear',
        category: 'Psychology',
        durationMinutes: 38,
        audioFileUrl: 'https://s3.amazonaws.com/audio/on-fear.mp3',
        sortOrder: 3,
        publishedAt: new Date('2024-02-15'),
      },
    ],
  });

  await prisma.quote.createMany({
    data: [
      {
        text: 'The old, repetitive, habitual is a dead thing.',
        isFeatured: true,
      },
      {
        text: 'Truth is a pathless land.',
        isFeatured: true,
      },
      {
        text: 'Freedom is at the very beginning, not at the end.',
        isFeatured: true,
      },
    ],
  });

  console.log('Seed completed!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

Run: `node prisma/seed.js`

### 1.5 Database Configuration

**Create `.env` (local dev):**
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/consciousness"
JWT_SECRET="your-random-secret-key-min-32-chars"
EMAIL_API_KEY="your-sendgrid-key"
S3_BUCKET="your-bucket-name"
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
FRONTEND_URL="http://localhost:3000"
PORT=5000
NODE_ENV=development
```

**Create `.env.example` (commit this, not `.env`):**
```env
DATABASE_URL=postgresql://user:password@host:5432/consciousness
JWT_SECRET=your-secret-here-min-32-chars
EMAIL_API_KEY=your-sendgrid-api-key
S3_BUCKET=your-s3-bucket-name
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
FRONTEND_URL=http://localhost:3000
PORT=5000
NODE_ENV=development
```

**Add to `.gitignore`:**
```
.env
.env.local
node_modules/
dist/
.DS_Store
```

---

## Database Architecture: Local + Cloud Flexibility

### Why This Architecture
- **You:** Develop locally with PostgreSQL
- **Friend:** Deploy to cloud (AWS RDS, Railway, Render) by changing **only `DATABASE_URL`**
- **Code stays identical** — no API changes needed

### How It Works

#### 1. Prisma ORM
Prisma abstracts the database layer. Your code never writes SQL directly:

```javascript
// Same code works with local PostgreSQL OR cloud PostgreSQL
const articles = await prisma.article.findMany();
const article = await prisma.article.findUnique({ where: { slug: 'self-reflection' } });
```

**Connection happens via `DATABASE_URL` in `.env`**

#### 2. Environment Variables

**Local Development (.env):**
```env
DATABASE_URL="postgresql://postgres@localhost:5432/consciousness"
```

**Friend's Cloud Deployment (.env):**
```env
DATABASE_URL="postgresql://user:password@consciousness-db.railway.app:5432/consciousness"
```

**Same code. Only the connection string changes.**

#### 3. Migrations (Version Controlled)

Migration files live in Git:

```bash
# You create schema locally
npx prisma migrate dev --name init

# This generates:
# - prisma/migrations/001_init/migration.sql (version controlled)
# - updates prisma/schema.prisma

# Friend applies same migration to cloud
npx prisma migrate deploy  # applies all pending migrations
```

**Both local and cloud use identical SQL.**

#### 4. Friend's Cloud Deployment (3 Steps)

Step 1: Get cloud database URL:
```
postgresql://user:password@console.neon.tech:5432/consciousness
```

Step 2: Set environment variable (no code changes):
```bash
export DATABASE_URL="postgresql://user:password@cloud-host:5432/consciousness"
```

Step 3: Run migrations:
```bash
npx prisma migrate deploy
```

**Done!** App now uses cloud database.

---

## Local PostgreSQL Setup

### Install PostgreSQL (macOS):
```bash
brew install postgresql@15
brew services start postgresql@15
createdb consciousness
```

### Install PostgreSQL (Ubuntu/Linux):
```bash
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start
createdb consciousness
```

### Install PostgreSQL (Windows):
Download from https://www.postgresql.org/download/windows/

### Test Connection:
```bash
psql -U postgres -d consciousness -c "SELECT 1;"
```

### Set .env:
```env
DATABASE_URL="postgresql://postgres@localhost:5432/consciousness"
```

### Run migrations:
```bash
npx prisma migrate dev --name init
```

---

## Cloud Database Options for Friend

| Provider | Setup | Free Tier | Pros | Cons |
|----------|-------|-----------|------|------|
| **Railway.app** | 2 clicks | 5GB, $5/month | Easiest, great UI | Pricing tier |
| **Render.com** | 2 clicks | Free tier | Generous free | UI can be slow |
| **Neon** | 2 clicks | 3GB free | Serverless, fast | Limited free |
| **Supabase** | 2 clicks | 2GB free | Built-in auth | Limited free |
| **AWS RDS** | 10+ clicks | 12 months free | Scalable, reliable | Complex setup |

**Recommendation for friend:** Railway or Render (easiest, Prisma-ready)

---

## Phase 2: Newsletter & Community Signup (HIGH PRIORITY)
**Goal:** Capture emails from users  
**Est. Time:** 2 days  
**Depends on:** Phase 1 complete

### 2.1 Newsletter Subscribe Endpoint
- [ ] Endpoint: `POST /api/newsletter/subscribe`
- [ ] Request body: `{ "email": "user@example.com" }`
- [ ] Validation:
  - Email format validation
  - Reject if email already exists (silent or error message)
  - Rate limit: max 5 requests per minute from IP
- [ ] Response: `{ "success": true, "message": "Welcome to the community" }`
- [ ] Errors: 400 (invalid email), 409 (duplicate), 429 (rate limited)
- [ ] Store: INSERT into `newsletter_subscribers`

### 2.2 Welcome Email
- [ ] After successful subscribe, trigger email
- [ ] Use SendGrid API or Resend
- [ ] Template: Welcome message + unsubscribe link
- [ ] Link: `/api/newsletter/unsubscribe?token={unsubscribeToken}`
- [ ] Handle email failures gracefully (log but don't fail signup)

### 2.3 Unsubscribe Endpoint
- [ ] Endpoint: `GET /api/newsletter/unsubscribe?token={unsubscribeToken}`
- [ ] Validate token, set `isActive = false`
- [ ] Response: "You've been unsubscribed" page or JSON

---

## Phase 3: Articles API (HIGH PRIORITY)
**Goal:** Serve dynamic article content  
**Est. Time:** 2 days  
**Depends on:** Phase 1 + Phase 2

### 3.1 GET /api/articles (List All Articles)
- [ ] Response format:
  ```json
  {
    "articles": [
      {
        "id": 1,
        "slug": "self-reflection",
        "title": "What Does It Mean To Self Reflection?",
        "summary": "...",
        "readTimeMinutes": 8,
        "isFeatured": true,
        "publishedAt": "2024-01-15T10:00:00Z"
      }
    ],
    "total": 4
  }
  ```
- [ ] Optional query params: `?featured=true`, `?category=consciousness`, `?limit=10&offset=0`
- [ ] Return only published articles (`publishedAt <= now`)

### 3.2 GET /api/articles/:slug (Single Article)
- [ ] Response:
  ```json
  {
    "id": 1,
    "slug": "self-reflection",
    "title": "...",
    "summary": "...",
    "body": "... (full HTML content)",
    "readTimeMinutes": 8,
    "category": "consciousness",
    "publishedAt": "2024-01-15T10:00:00Z"
  }
  ```
- [ ] 404 if slug not found or not published

### 3.3 Admin Article CRUD
- [ ] `POST /api/admin/articles` (create)
  - Require JWT auth
  - Body: `{ title, slug, summary, body, readTimeMinutes, category, isFeatured }`
  - Auto-set: `publishedAt = now`, `createdAt`
- [ ] `PUT /api/admin/articles/:id` (update)
  - Require JWT auth
  - Allow editing all fields
  - Update `updatedAt`
- [ ] `DELETE /api/admin/articles/:id` (soft or hard delete)
  - Require JWT auth
- [ ] Validate: title, slug required; slug must be URL-safe
- [ ] Check authorization (admin only)

---

## Phase 4: E-books Upload & Download (MEDIUM PRIORITY)
**Goal:** Serve downloadable PDFs securely  
**Est. Time:** 3 days  
**Depends on:** Phase 1 + file storage setup

### 4.1 File Storage Setup
- [ ] Choose: AWS S3 or Cloudflare R2 (do NOT store on app server)
- [ ] Create bucket
- [ ] Configure CORS for frontend domain
- [ ] Set up AWS SDK in app
- [ ] Plan folder structure: `/ebooks/`, `/audio/`

### 4.2 GET /api/ebooks (List All E-books)
- [ ] Response:
  ```json
  {
    "ebooks": [
      {
        "id": 1,
        "title": "On The Inward Life",
        "subtitle": "Essays I",
        "description": "...",
        "coverImageUrl": "https://..."
      }
    ]
  }
  ```

### 4.3 GET /api/ebooks/:id/download (Signed Download URL)
- [ ] Generate AWS S3 signed URL with 1-hour expiry
- [ ] Response: `{ "downloadUrl": "https://..." }`
- [ ] Browser downloads PDF using signed URL
- [ ] No auth required (signed URL is the "token")

### 4.4 Admin E-book Upload
- [ ] `POST /api/admin/ebooks/upload` (multipart form)
- [ ] Require JWT auth
- [ ] Fields: title, subtitle, description, pdf file, cover image (optional)
- [ ] Upload PDF to S3 → store URL in DB
- [ ] Upload cover image to S3 → store URL in DB
- [ ] Validate: PDF < 50MB, only PDF format
- [ ] Response: `{ "id": 1, "title": "...", "pdfFileUrl": "..." }`

---

## Phase 5: Discourses Audio Streaming (MEDIUM PRIORITY)
**Goal:** Stream audio files  
**Est. Time:** 3 days  
**Depends on:** Phase 1 + file storage setup

### 5.1 GET /api/discourses (List All Discourses)
- [ ] Response:
  ```json
  {
    "discourses": [
      {
        "id": 1,
        "title": "The Ground Of Being",
        "category": "Consciousness",
        "durationMinutes": 42,
        "sortOrder": 1,
        "publishedAt": "2024-01-10T00:00:00Z"
      }
    ]
  }
  ```
- [ ] Ordered by `sortOrder` ascending

### 5.2 GET /api/discourses/:id (Single Discourse)
- [ ] Same as list + return signed audio URL

### 5.3 Admin Audio Upload
- [ ] `POST /api/admin/discourses/upload` (multipart form)
- [ ] Require JWT auth
- [ ] Fields: title, category, durationMinutes, audio file, sortOrder
- [ ] Upload MP3 to S3 → store URL in DB
- [ ] Validate: MP3 < 200MB, audio format only
- [ ] Auto-set: `publishedAt = now`
- [ ] Response: `{ "id": 1, "title": "...", "audioFileUrl": "..." }`

---

## Phase 6: Admin Authentication & Dashboard (MEDIUM PRIORITY)
**Goal:** Protect admin endpoints  
**Est. Time:** 2 days  
**Depends on:** Phase 1

### 6.1 Admin Login
- [ ] Endpoint: `POST /api/admin/login`
- [ ] Request: `{ "email": "admin@...", "password": "..." }`
- [ ] Response on success: `{ "token": "eyJhbGc...", "user": { "id": 1, "email": "..." } }`
- [ ] Response on failure: 401 with `{ "error": "Invalid credentials" }`
- [ ] Hash passwords with bcrypt (10 rounds)
- [ ] Compare with `await bcrypt.compare(password, hash)`
- [ ] Generate JWT: `sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' })`

### 6.2 JWT Middleware
- [ ] Create middleware: extract token from `Authorization: Bearer <token>` header
- [ ] Verify token signature + expiry
- [ ] If invalid: 401 response
- [ ] If valid: attach `req.user = { id, email }` and proceed
- [ ] Apply to all `/api/admin/*` routes

### 6.3 Admin Subscriber Management
- [ ] `GET /api/admin/subscribers`
  - Response: `{ "subscribers": [{ "email": "...", "subscribedAt": "..." }], "total": 150 }`
  - Optional: `?page=1&limit=50` for pagination
  - Optional: CSV export endpoint
  - Require JWT auth

---

## Phase 7: Quotes & Contact Form (LOW PRIORITY)
**Goal:** Additional content management  
**Est. Time:** 1 day  
**Depends on:** Phase 1

### 7.1 Quotes Management
- [ ] `GET /api/quotes` → list all quotes, filter by `isFeatured`
- [ ] Admin CRUD: `POST/PUT/DELETE /api/admin/quotes`

### 7.2 Contact Form
- [ ] `POST /api/contact`
  - Body: `{ "name": "...", "email": "...", "message": "..." }`
  - Validate: all fields required, email format
  - Rate limit: 5 per minute per IP
  - Send email to admin inbox
  - Response: `{ "success": true, "message": "Thank you for contacting us" }`

---

## Phase 8: Security & Validation (CRITICAL)
**Goal:** Production-ready security  
**Est. Time:** 2 days  
**Parallel with:** Other phases

### 8.1 Input Validation
- [ ] Use **joi** or **zod** for schema validation
- [ ] Create validators for each endpoint:
  - Email format (RFC 5322)
  - Required vs optional fields
  - String length limits
  - Number ranges
- [ ] Apply validation middleware to all endpoints
- [ ] Return 400 with field-level errors on validation failure

### 8.2 Rate Limiting
- [ ] Install `express-rate-limit`
- [ ] Apply to sensitive endpoints:
  - `POST /api/newsletter/subscribe` → 5/min per IP
  - `POST /api/contact` → 5/min per IP
  - `POST /api/admin/login` → 10/15min per IP (brute force protection)
- [ ] Response: 429 Too Many Requests

### 8.3 CORS Configuration
- [ ] Whitelist frontend domain in production: `https://yourfrontend.com`
- [ ] Development: allow `http://localhost:3000`
- [ ] Allow credentials: `credentials: true` if using cookies
- [ ] Expose headers: `Content-Length`, `X-Total-Count`

### 8.4 Error Handling
- [ ] Global error handler middleware
- [ ] Log all errors with timestamp, endpoint, message
- [ ] Response to client: generic message, never expose stack traces
- [ ] Specific errors only where needed:
  - 400 for validation
  - 401 for auth
  - 404 for not found
  - 409 for conflicts (duplicate email)

### 8.5 HTTPS & Security Headers
- [ ] Force HTTPS in production
- [ ] Add headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`
- [ ] HSTS header: `Strict-Transport-Security: max-age=31536000`

---

## Phase 9: Testing & Documentation (MEDIUM PRIORITY)
**Goal:** Verify all features work  
**Est. Time:** 2 days

### 9.1 Unit & Integration Tests
- [ ] Test newsletter signup: valid email, invalid email, duplicate, rate limit
- [ ] Test articles CRUD: create, read, update, delete, invalid slug
- [ ] Test admin login: correct password, wrong password, missing user
- [ ] Test file uploads: valid file, oversized file, wrong format
- [ ] Use Jest

### 9.2 API Documentation
- [ ] Auto-generate Swagger/OpenAPI from code (recommended)
- [ ] Document for frontend team:
  - Base URL: `https://api.consciousness.journal`
  - Example requests/responses
  - Error codes
  - Authentication method (JWT Bearer token)

---

## Phase 10: Deployment & Monitoring (HIGH PRIORITY)
**Goal:** Launch to production  
**Est. Time:** 1-2 days

### 10.1 Choose Hosting
- [ ] Options: Heroku, Railway, AWS EC2, DigitalOcean, Vercel
- [ ] Deploy script (GitHub Actions or manual)
- [ ] Environment variables per environment

### 10.2 Database in Production
- [ ] Migrate to managed PostgreSQL (AWS RDS, Railway, Render)
- [ ] Backups enabled
- [ ] Connection pooling configured

### 10.3 Monitoring & Logging
- [ ] Log aggregation (Sentry for errors, ELK/Datadog)
- [ ] Monitor: response times, error rates, uptime
- [ ] Alerts: when error rate > 5%

### 10.4 CDN for File Downloads
- [ ] Consider CloudFront in front of S3
- [ ] Cache headers on API responses (articles: 1 hour)

---

## Tech Stack Summary

| Category | Choice | Notes |
|----------|--------|-------|
| **Language/Framework** | Node.js + Express | Fast, JavaScript ecosystem |
| **Database ORM** | Prisma | Type-safe, database-agnostic |
| **Database** | PostgreSQL | Local + cloud ready |
| **File Storage** | AWS S3 or Cloudflare R2 | Not on app server |
| **Email Service** | SendGrid or Resend | Newsletter + contact emails |
| **Authentication** | JWT + bcrypt | Admin login protection |
| **Validation** | joi or zod | Input validation |
| **Rate Limiting** | express-rate-limit | Prevent spam/brute force |
| **Testing** | Jest + Supertest | Unit + integration tests |
| **Hosting** | Heroku/Railway/AWS | Your choice |

---

## Key API Response Format (for frontend consistency)

**Success response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

**Error response:**
```json
{
  "success": false,
  "error": "Error message",
  "details": { "field": "error message" }
}
```

---

## Sample Content (for seeding)

### Articles (4)
1. **What Does It Mean To Self Reflection?** (slug: `self-reflection`, 8 min, featured)
2. **Can Thought Understand Itself?** (slug: `thought-understands-itself`, 6 min, featured)
3. **Intelligence Beyond Intellect** (slug: `intelligence-beyond-intellect`, 9 min)
4. **The Nature Of Psychological Time** (slug: `psychological-time`, 7 min)

### E-Books (4)
1. On The Inward Life (Essays I)
2. Attention & Action (Essays II)
3. The Quiet Mind (A Reader)
4. Notes On Freedom (Fragments)

### Discourses (3)
1. The Ground Of Being — Consciousness — 42 min
2. Order Without Authority — Society — 55 min
3. On Fear — Psychology — 38 min

### Quotes (3)
- "The old, repetitive, habitual is a dead thing."
- "Truth is a pathless land."
- "Freedom is at the very beginning, not at the end."

---

## Development Workflow

1. **Setup Phase 1** → commit to Git
2. **Implement one phase at a time** → test locally
3. **Push to staging** → run integration tests
4. **Merge to main** when tests pass
5. **Deploy to production** on Phase 10

---

## For Your Friend: Cloud Deployment Instructions

Your friend only needs to do these 3 things (no code changes):

1. **Get cloud database URL** from Railway/Render:
   ```
   postgresql://user:password@cloud-host:5432/consciousness
   ```

2. **Update environment variable:**
   ```bash
   export DATABASE_URL="postgresql://user:password@cloud-host:5432/consciousness"
   ```

3. **Run migrations:**
   ```bash
   npx prisma migrate deploy
   ```

**Done!** App now uses cloud database. No API changes needed.

---

## Next Steps

1. ✅ **Confirm tech stack** (Node.js + Express + PostgreSQL + Prisma)
2. ✅ **Read this plan** — understand the phases
3. 🔜 **Phase 1:** Set up project, database schema, migrations
4. 🔜 **Phase 2:** Newsletter API
5. 🔜 **Phase 3:** Articles API
6. 🔜 Continue through Phase 10...

---

**Plan Created:** May 28, 2025  
**Status:** Ready for Phase 1  
**Framework:** Node.js + Express  
**Database:** PostgreSQL (local + cloud ready via environment variables)
