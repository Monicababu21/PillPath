# PillPath – Medication Routine Companion

## 1. Project Overview

**PillPath** is a full-stack MERN (MongoDB, Express.js, React, Node.js) medication routine companion built for educational purposes as part of the She Builds capstone project. It helps users organize personal daily medication schedules, track live in-app reminder statuses (`Due Now`, `Upcoming`, `Missed`, and `Taken`), review past completion history, and inspect monthly adherence on a CSS-based calendar.

Each user account maintains private, authenticated access to its own medication records backed by MongoDB and JSON Web Tokens (JWT).

---

## 2. Key Features

- **User Registration and Login:** Account creation and sign-in with client-side and server-side input validation.
- **JWT Authentication:** Stateless token-based authentication (`Authorization: Bearer <token>`) protecting private API routes and dashboard views.
- **Password Hashing with bcrypt:** Passwords are salted and hashed with `bcryptjs` before persistence and excluded from API responses.
- **Add, View, Edit, and Delete Medicines:** Full CRUD workflow for scheduled doses (`name`, `dosage`, `date`, `time`, `notes`, and `status`) with confirmation modals before deletion.
- **Mark Medicines as Taken:** One-click status logging (`PATCH /api/medicines/:id/taken`) with timestamp tracking (`takenAt`) and undo support back to `Pending`.
- **Daily Medication Dashboard:** Displays personalized time-of-day greeting, current local date, today's total/taken/pending counts, daily completion percentage bar, chronological timeline, and grouped `Due Now`, `Upcoming`, `Missed`, and `Taken Today` sections.
- **Automatic Reminder Status Labels:** Compares scheduled local date and time against the current clock and refreshes every minute via React `useEffect`:
  - **TAKEN:** Marked `Taken` by the user.
  - **UPCOMING:** Scheduled date and time is in the future.
  - **DUE NOW:** Scheduled time has arrived and is within the 15-minute active window.
  - **MISSED:** Scheduled time has passed beyond the 15-minute active window without being marked `Taken`.
- **Medication History:** Lists previously completed (`Taken`) and `Missed` doses grouped by date with search, status, and date-range (`From` / `To`) filters.
- **Adherence Calendar:** Monthly calendar grid using pure CSS visual indicators (status dots, completion ratios, and progress bars) with clickable daily inspection.
- **Search and Filtering:** Real-time filtering by medicine name, dosage, notes, reminder status, and date range.
- **Protected Routes & User-Specific Data:** Unauthenticated requests return `401`, and cross-user medicine access is blocked with `403`.

---

## 3. Technologies Used

Listed directly from [`client/package.json`](./client/package.json) and [`server/package.json`](./server/package.json):

### Frontend (`client/`)
- **React** (`^18.3.1`) & **React DOM** (`^18.3.1`)
- **React Router DOM** (`^7.1.1`)
- **Vite** (`^6.0.11`) & `@vitejs/plugin-react` (`^4.3.4`)
- **CSS3** (custom properties, Flexbox, CSS Grid, responsive media queries, pure CSS progress/calendar indicators)
- **Fetch API** (native browser HTTP client wrapped in `client/src/api/client.js`)
- **Inline SVG Icons** (`client/src/components/Icons.jsx` — zero external icon libraries)

### Backend (`server/`)
- **Node.js** (ES Modules) & **Express.js** (`^4.21.2`)
- **MongoDB** & **Mongoose** (`^8.9.5`)
- **jsonwebtoken** (`^9.0.2`)
- **bcryptjs** (`^2.4.3`)
- **cors** (`^2.8.5`)
- **dotenv** (`^16.4.7`)

### Testing Tools
- **Node.js Built-in Test Runner** (`node:test` & `node:assert/strict`)

---

## 4. Project Structure

```text
PillPath/
├── .gitignore
├── README.md
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── components/
│   │   │   ├── AppLayout.jsx
│   │   │   ├── AuthSplitLayout.jsx
│   │   │   ├── BrandLogo.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── Icons.jsx
│   │   │   ├── MedicineCard.jsx
│   │   │   ├── MedicineForm.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── PublicRoute.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AddMedicinePage.jsx
│   │   │   ├── AdherenceCalendarPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── EditMedicinePage.jsx
│   │   │   ├── HistoryPage.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── SettingsPage.jsx
│   │   └── utils/
│   │       └── reminderStatus.js
│   └── tests/
│       └── reminderStatus.test.js
└── server/
    ├── .env.example
    ├── package.json
    ├── package-lock.json
    ├── src/
    │   ├── app.js
    │   ├── index.js
    │   ├── config/
    │   │   └── db.js
    │   ├── controllers/
    │   │   ├── authController.js
    │   │   └── medicineController.js
    │   ├── middleware/
    │   │   ├── auth.js
    │   │   └── errorHandler.js
    │   ├── models/
    │   │   ├── Medicine.js
    │   │   └── User.js
    │   ├── routes/
    │   │   ├── authRoutes.js
    │   │   └── medicineRoutes.js
    │   └── utils/
    │       └── validators.js
    └── tests/
        └── api.test.js
```

---

## 5. Installation and Setup

### Prerequisites
- **Node.js** (v18+ recommended; verified on v24.21.0)
- **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

### Setup Steps

1. **Install backend and frontend dependencies:**
   ```bash
   npm install --prefix server
   npm install --prefix client
   ```

2. **Create environment files from the provided examples:**
   - Copy `server/.env.example` to `server/.env` and set your local or hosted values.
   - Optionally copy `client/.env.example` to `client/.env` (defaults to `/api` via Vite dev proxy).

3. **Start the backend server (port `5000` by default):**
   ```bash
   npm run dev --prefix server
   ```

4. **Start the frontend development server (port `5173` by default):**
   ```bash
   npm run dev --prefix client
   ```

5. **Open the application:**
   Visit `http://localhost:5173` in your browser. In development, Vite proxies `/api` requests to `http://localhost:5000`.

---

## 6. Environment Variables

Only the variable names defined in [`server/.env.example`](./server/.env.example) and [`client/.env.example`](./client/.env.example) are required. Never commit real `.env` files or secrets.

### Backend (`server/.env.example`)
| Variable | Purpose | Example Placeholder |
| --- | --- | --- |
| `PORT` | Port for the Express server | `5000` |
| `MONGODB_URI` | MongoDB database connection URI | `mongodb://127.0.0.1:27017/pillpath` |
| `JWT_SECRET` | Secret key used to sign and verify JWTs | `<replace-with-strong-random-secret>` |
| `JWT_EXPIRES_IN` | Token lifetime (e.g., `7d`) | `7d` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS | `http://localhost:5173` |

### Frontend (`client/.env.example`)
| Variable | Purpose | Example Placeholder |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for backend API requests | `/api` |

---

## 7. API Documentation

All JSON responses return structured error messages (`{ "message": "...", "errors": { ... } }`) on validation or authorization failures. Protected endpoints require:

```http
Authorization: Bearer <jwt_token>
```

### Health Check

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Returns `{ "status": "ok", "service": "PillPath API" }` |

### Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user and return `{ message, token, user }` (`201`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return `{ message, token, user }` (`200`) |
| `GET` | `/api/auth/me` | Protected | Return current authenticated user profile `{ user }` (`200`) |

**Example Request — `POST /api/auth/register`:**
```json
{
  "name": "Clara Bennett",
  "email": "clara@example.com",
  "password": "<password-min-6-chars>",
  "confirmPassword": "<password-min-6-chars>"
}
```

**Example Request — `POST /api/auth/login`:**
```json
{
  "email": "clara@example.com",
  "password": "<password>"
}
```

### Medicine Endpoints (`/api/medicines`)

All `/api/medicines` routes require a valid JWT and are strictly scoped to `req.user._id`. Accessing another user's medicine returns `403`.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/medicines` | Protected | Create a scheduled medicine (`201`) |
| `GET` | `/api/medicines` | Protected | List logged-in user's medicines (`200`). Supports query params: `date`, `from`, `to` (`YYYY-MM-DD`), `status` (`Pending` or `Taken`), `search`, `sort` (`asc` or `desc`) |
| `GET` | `/api/medicines/:id` | Protected | Fetch a single medicine owned by the user (`200`) |
| `PUT` | `/api/medicines/:id` | Protected | Update `name`, `dosage`, `date`, `time`, `notes`, or `status` (`200`) |
| `DELETE` | `/api/medicines/:id` | Protected | Delete a medicine entry owned by the user (`200`) |
| `PATCH` | `/api/medicines/:id/taken` | Protected | Mark medicine `status` as `"Taken"` and record `takenAt` (`200`) |

**Example Request — `POST /api/medicines`:**
```json
{
  "name": "Vitamin D3",
  "dosage": "1000 IU",
  "date": "2026-12-17",
  "time": "08:30",
  "notes": "Take with breakfast"
}
```

**Example Request — `PUT /api/medicines/:id`:**
```json
{
  "dosage": "2000 IU",
  "time": "09:00",
  "notes": "Updated morning time",
  "status": "Pending"
}
```

---

## 8. Test Login Credentials

PillPath does **not** pre-seed a hardcoded demo account into MongoDB. To test the application locally:

1. Navigate to `/register` (or click **Get Started**) and create a new account, or use the credentials below as a template when registering a demonstration user:
   - **Demo Email:** `<test1@example.com>` *(register first on `/register`)*
   - **Demo Password:** `<123456>`
2. Once logged in on the Dashboard, if your schedule is empty, you can click **Load Sample Schedule** to populate three sample entries (`Vitamin D3`, `Omega-3 Fish Oil`, and `Magnesium Glycinate`) into MongoDB for testing.

---

## 9. Screenshots

### Login Page
Split-screen authentication view featuring the forest-green PillPath branding panel and the warm-ivory sign-in form with password visibility toggle.

![Login Page](docs/screenshots/login.png)

### Dashboard
Daily medication overview showing today's counts, daily completion progress, search and status filters, grouped reminder sections (`Due Now`, `Upcoming`, `Missed`, and `Taken Today`), and the chronological timeline.

![Dashboard](docs/screenshots/dashboard.png)

### Add Medicine
Form for scheduling a new medicine dose with name, dosage, date, time, optional notes, and quick sample entries.

![Add Medicine](docs/screenshots/add-medicine.png)

### Edit Medicine
Pre-populated medicine edit form allowing updates to dosage, scheduled date and time, completion status, and routine notes.

![Edit Medicine](docs/screenshots/edit-medicine.png)

### Medication History
Completion log displaying previously scheduled `Taken` and `Missed` doses grouped by date with search, status, and date-range filters.

![Medication History](docs/screenshots/history.png)

### Adherence Calendar
Monthly calendar view using pure CSS visual indicators (status dots, completion ratios, and progress bars) alongside a selected-day dose detail panel.

![Adherence Calendar](docs/screenshots/adherence-calendar.png)

---

## AI-Assisted Development

AI tools were used as a development assistant alongside hands-on engineering, code review, manual testing, and debugging. All final implementation choices, verification, and corrections were owned by the developer. *(Note: The prompts below are concise prompt summaries describing each workflow stage, not verbatim historical transcripts.)*

### 1. Project Development

**Prompt summary:**
> "Help me develop a MERN-stack medication reminder application with separate client and server folders, JWT authentication, MongoDB models, medicine CRUD operations and a React dashboard."

- **AI Assistance:** Assisted in scaffolding the separate `client/` and `server/` project structure, initial Mongoose `User` and `Medicine` schemas, Express routing layout, JWT middleware, and the initial React dashboard components.
- **Developer Review & Corrections:** I reviewed all generated files and overall project architecture to ensure clean separation between frontend and backend responsibilities, tested the APIs against local MongoDB, and corrected implementation details such as ensuring password exclusion on user responses, validating calendar dates and 24-hour times, and keeping environment examples free of secrets.

### 2. Backend Debugging and API Development

**Prompt summary:**
> "Help me implement and debug Express API endpoints for user authentication, medicine management, protected routes and user-specific medicine access."

- **AI Assistance:** Assisted with debugging backend validation and ownership checks, refining error-handling responses, and structuring backend integration tests.
- **Developer Review & Verification:** I verified all Express routes and controller logic (`authRoutes.js`, `medicineRoutes.js`, `authController.js`, and `medicineController.js`), tested endpoints using Postman, and checked JWT route protection and user-specific medicine isolation (confirming unauthenticated requests return `401` and cross-user access returns `403`).

### 3. Frontend Design and UI Refinement

**Prompt summary:**
> "Improve the PillPath frontend with consistent Inter typography, a professional forest-green and ivory color palette, and split-screen login and registration pages while preserving existing functionality."

- **AI Assistance:** Assisted with frontend CSS refinements, unifying global typography on Inter, building the forest-green and warm-ivory split-screen layout for Login and Registration, and replacing external icon imports with inline SVG components.
- **Developer Review & Testing:** I reviewed all updated pages and responsive layouts across desktop and mobile viewports, manually tested login, registration, and full medicine management workflows (add, edit, mark taken, delete, history, and adherence calendar), and verified consistent Inter typography across every page and component.

---

## 11. Testing

### Automated Backend Integration Tests
Requires MongoDB running locally (uses an isolated `pillpath_test` database and drops it after running):
```bash
npm test --prefix server
```
- Verified **8/8 tests passing** in [`server/tests/api.test.js`](./server/tests/api.test.js):
  - `GET /api/health` status check
  - Registration validation & duplicate email conflict (`409`)
  - Password omission from JSON responses
  - Login authentication & invalid credential rejection (`401`)
  - Protected `/api/auth/me` and `/api/medicines` routes
  - Calendar date & time validation (`400`)
  - Strict cross-user ownership enforcement (`403`)
  - Full medicine CRUD + `PATCH /api/medicines/:id/taken`

### Automated Frontend Reminder Logic Tests
```bash
node --test client/tests/*.test.js
```
- Verified **5/5 tests passing** in [`client/tests/reminderStatus.test.js`](./client/tests/reminderStatus.test.js):
  - `TAKEN`, `UPCOMING`, `DUE NOW` (15-minute window), and `MISSED` status calculations
  - Local `YYYY-MM-DD` date and 12-hour time formatting

### Frontend Production Build
```bash
npm run build --prefix client
```
- Verified clean production build (`vite build` transforming 61 modules with zero errors).

### Manual / Postman API Testing
Postman collections are not stored in the repository; to test endpoints manually with Postman or `curl`:
1. Start the backend (`npm run dev --prefix server`).
2. `POST http://localhost:5000/api/auth/register` or `POST http://localhost:5000/api/auth/login` to obtain a `token`.
3. Add header `Authorization: Bearer <token>` and exercise `GET`, `POST`, `PUT`, `PATCH /taken`, and `DELETE` against `http://localhost:5000/api/medicines`.

---

## 12. Deployment

Deployment is **pending** (not yet hosted).

- **Live Frontend URL:** https://pill-path-pi.vercel.app/
- **Live Backend API URL:** https://pillpath.onrender.com

### Deployment Steps (When Ready)
1. **Database:** Provision a MongoDB Atlas cluster and copy its connection string into `MONGODB_URI`.
2. **Backend (`server/`):** Deploy to a Node.js host (e.g., Render or Railway) with `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL` set to your deployed frontend URL. Start command: `npm start`.
3. **Frontend (`client/`):** Deploy to a static host (e.g., Vercel or Netlify) with build command `npm run build`, output directory `dist`, and `VITE_API_URL` set to your deployed backend `/api` URL. Ensure SPA fallback routing rewrites unknown paths to `index.html`.

---

## 13. Educational Disclaimer

**PillPath – Medication Routine Companion** is developed solely as an **educational capstone project** to demonstrate full-stack MERN architecture, authentication, and UI design. It does **not** provide medical advice, clinical guidance, dosage recommendations, or real treatment decisions. Always consult a qualified healthcare professional regarding medications and treatment plans.
