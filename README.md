# Helping Hands

Helping Hands is a volunteering web application that helps people find volunteering opportunities that fit around their other commitments. Volunteers create a profile with their interests, skills and availability, and receive recommended opportunities. Organisers create an organisation, publish opportunities and manage applications.

The application has a React frontend, a PHP REST API and a MySQL database, with authentication handled by Clerk.

---

## File structure

```
HelpingHands/
├── README.md
├── backend/                     PHP REST API
│   ├── api/                     One endpoint file per resource
│   │   ├── applications.php     Apply for opportunities; organisers review applications and confirm hours
│   │   ├── opportunities.php    List, search, filter and recommend opportunities; organisers create, edit and delete them
│   │   ├── opportunity-types.php  List of opportunity types (lookup)
│   │   ├── organiser.php        Create an organisation and load the organiser dashboard
│   │   ├── profile.php          Create, read, update and delete the signed-in volunteer's profile
│   │   ├── sectors.php          List of sectors / interests (lookup)
│   │   └── skills.php           List of skills (lookup)
│   ├── database/
│   │   ├── schema.sql           Creates the database and all tables
│   │   └── seed.sql             Sample data (sectors, opportunity types, skills, opportunities)
│   ├── tests/                   PHPUnit unit tests
│   ├── auth.php                 Verifies Clerk session tokens
│   ├── database.php             Database connection and all SQL queries (data layer)
│   ├── functions.php            Validation, CORS and helper functions (application logic)
│   ├── composer.json            PHP dependencies
│   └── .env                     Backend settings (not committed, see below)
└── frontend/                    React application (Vite)
    ├── public/                  Static files (icons)
    ├── src/
    │   ├── components/          Reusable components (NavBar, Footer, Search, OpportunityCard, ProfileForm...)
    │   ├── pages/               Pages (Home, Find Opportunities, Profile, Dashboards, Sign up...)
    │   ├── config.js            Address of the backend API
    │   ├── App.jsx              Routes
    │   └── main.jsx             Entry point
    ├── index.html
    ├── package.json             JavaScript dependencies
    ├── vite.config.js
    ├── eslint.config.js
    └── .env                     Frontend settings (not committed, see below)
```

---

## Prerequisites

Install these before setting up the project:

| Tool | Notes |
|---|---|
| Node.js and npm | A recent LTS version (Node 20 or later) |
| PHP 8 | With the `pdo_mysql`, `curl`, `openssl` and `mbstring` extensions enabled in `php.ini` |
| Composer | PHP package manager, from getcomposer.org |
| MySQL 8 | Running locally on port 3306 |
| A Clerk account | Free, from clerk.com, with an application created for Helping Hands |

---

## Dependencies

### Backend (installed with Composer)

| Package | Purpose |
|---|---|
| `firebase/php-jwt` | Verifies Clerk session tokens (JWTs) |
| `vlucas/phpdotenv` | Loads settings from the backend `.env` file |
| `phpunit/phpunit` (development only) | Runs the unit tests |

### Frontend (installed with npm)

| Package | Purpose |
|---|---|
| `react`, `react-dom` | User interface |
| `react-router` | Page routing |
| `@clerk/react` | Sign up, sign in and session tokens |
| `tailwindcss`, `@tailwindcss/vite` | Styling |
| `lucide-react` | Icons |
| `vite`, `@vitejs/plugin-react` (development only) | Development server and build tool |
| `eslint` and plugins (development only) | Linting |

---

## Running the project locally

### 1. Create the database

Run the two SQL files against your local MySQL server, in this order (for example with SQLTools in VS Code, MySQL Workbench, or the MySQL command line):

1. `backend/database/schema.sql` creates the `helping_hands` database and its tables.
2. `backend/database/seed.sql` adds the sample data.

Running `schema.sql` again resets every table, so always run `seed.sql` straight after it.

### 2. Configure the backend

1. Open `backend/database.php` and set `DB_HOST`, `DB_NAME`, `DB_USER` and `DB_PASS` to match your local MySQL server.
2. Create a file called `.env` in the `backend` folder with these settings:

```
CLERK_FRONTEND_API_URL=https://your-app.clerk.accounts.dev
HELPING_HANDS_ALLOWED_ORIGINS=http://localhost:5173
CURL_CA_BUNDLE=C:\path\to\cacert.pem
```

| Setting | Where to find it |
|---|---|
| `CLERK_FRONTEND_API_URL` | Clerk Dashboard, API keys page (the Frontend API URL) |
| `HELPING_HANDS_ALLOWED_ORIGINS` | The address of the frontend; several addresses can be separated with commas |
| `CURL_CA_BUNDLE` | Optional. Only needed on Windows if PHP cannot verify Clerk's HTTPS certificate: download `cacert.pem` from curl.se and give its full path |

3. Install the PHP dependencies, from the `backend` folder:

```
composer install
```

### 3. Configure the frontend

1. Create a file called `.env` in the `frontend` folder:

```
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key
```

The publishable key is on the Clerk Dashboard, API keys page.

2. Check that `frontend/src/config.js` points at the local API:

```js
export const API_URL = 'http://localhost:8000/api'
```

3. Install the JavaScript dependencies, from the `frontend` folder:

```
npm install
```

### 4. Start the application

Use two terminals.

**Terminal 1: backend**, from the `backend` folder:

```
php -S localhost:8000
```

**Terminal 2: frontend**, from the `frontend` folder:

```
npm run dev
```

Then open **http://localhost:5173** in your browser.

