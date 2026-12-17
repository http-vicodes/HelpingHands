# Helping Hands

A volunteering web app that recommends opportunities based on a volunteer's interests, skills and availability. Organisers publish opportunities and manage applications.

**Stack:** React (Vite) · PHP REST API · MySQL · Clerk authentication

---

## File structure

```
HelpingHands/
├── backend/
│   ├── api/            Endpoints (profile, opportunities, applications, organiser, sectors, skills, opportunity-types)
│   ├── database/       schema.sql, seed.sql
│   ├── tests/          PHPUnit tests
│   ├── auth.php        Clerk token verification
│   ├── database.php    Database connection and queries
│   ├── functions.php   Validation and helpers
│   └── .env            Backend settings (not committed)
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── config.js   API address
    │   ├── App.jsx     Routes
    │   └── main.jsx    Entry point
```

---

## Prerequisites

- Node.js 20+ and npm
- PHP 8 (with `pdo_mysql`, `curl`, `openssl`, `mbstring` enabled)
- Composer
- MySQL 8 (port 3306)

No Clerk account is needed: the app uses the existing Helping Hands Clerk application.

---

## Setup

### 1. Database

Run in order: `backend/database/schema.sql`, then `backend/database/seed.sql`.

### 2. Backend

Create `backend/.env`:

```
CLERK_FRONTEND_API_URL=https://inspired-glowworm-6590.clerk.accounts.dev
HELPING_HANDS_ALLOWED_ORIGINS=http://localhost:5173
DB_HOST=localhost
DB_NAME=helping_hands
DB_USER=root
DB_PASS="your_mysql_password"
```


Then, in `backend`:

```
composer install
```

### 3. Frontend

In `frontend`:

```
npm install
```

---

## Run

| Terminal | Folder | Command |
|---|---|---|
| 1 | `backend` | `php -S localhost:8000` |
| 2 | `frontend` | `npm run dev` |

Open **http://localhost:5173**

---

## Tests

- **Unit:** `vendor/bin/phpunit tests` (in `backend`)
- **API and integration:** recorded in `TESTING.md`

---

