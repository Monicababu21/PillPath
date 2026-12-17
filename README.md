# PillPath – Your Medication Routine Companion

PillPath is a full-stack MERN medication routine companion designed with an editorial healthcare aesthetic. Users can register, log in with JWT authentication, schedule medicines, track live in-app reminder labels, inspect medication completion history, and visualize daily adherence across a monthly calendar.

## Tech Stack

- **Frontend:** React, Vite, React Router, CSS, Fetch API, Lucide React
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JSON Web Tokens (JWT), bcryptjs

## Project Structure

```text
PillPath/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/             # Fetch API client & token helpers
│   │   ├── components/      # Shared UI components & route guards
│   │   ├── context/         # AuthContext (session bootstrap & logout)
│   │   ├── pages/           # Landing, Auth, Dashboard, Forms, History, Calendar, Settings
│   │   └── utils/           # Local date/time reminder status calculation
│   ├── tests/               # Reminder status unit tests
│   └── .env.example
├── server/                  # Express + MongoDB backend
│   ├── src/
│   │   ├── config/          # MongoDB connection helper
│   │   ├── controllers/     # Auth & Medicine route handlers
│   │   ├── middleware/      # JWT auth & error handling
│   │   ├── models/          # Mongoose User & Medicine schemas
│   │   ├── routes/          # Express routers
│   │   └── utils/           # Input validation helpers
│   ├── tests/               # API integration tests
│   └── .env.example
└── README.md
```

## Environment Variables

Copy the example files before running locally, and replace placeholder values with your own secrets.

**`server/.env.example`**
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/pillpath
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**`client/.env.example`**
```env
VITE_API_URL=/api
```

## Local Setup & Running

1. **Install dependencies**
   ```bash
   npm install --prefix server
   npm install --prefix client
   ```

2. **Configure environment files**
   Create `server/.env` based on `server/.env.example` (ensure MongoDB is running locally or update `MONGODB_URI`).

3. **Start the backend API**
   ```bash
   npm run dev --prefix server
   ```

4. **Start the frontend dev server**
   ```bash
   npm run dev --prefix client
   ```
   Open `http://localhost:5173` in your browser.

## API Endpoints

### Authentication
- `POST /api/auth/register` — Register a new user account
- `POST /api/auth/login` — Authenticate and receive a JWT
- `GET /api/auth/me` — Fetch the authenticated user's profile (protected)

### Medicines (all routes protected & strictly user-scoped)
- `POST /api/medicines` — Schedule a new medicine
- `GET /api/medicines` — List logged-in user's medicines (`date`, `from`, `to`, `status`, `search`, `sort` query filters)
- `GET /api/medicines/:id` — Get a single medicine belonging to the user
- `PUT /api/medicines/:id` — Update medicine details or status
- `DELETE /api/medicines/:id` — Delete a medicine entry
- `PATCH /api/medicines/:id/taken` — Mark a medicine as `Taken`

## Reminder Status Logic

Reminder labels are evaluated locally against the current date and time and refreshed every minute via React `useEffect`:
- **TAKEN:** Marked as `Taken` by the user.
- **UPCOMING:** Scheduled date and time is in the future.
- **DUE NOW:** Scheduled time has arrived (within a 15-minute active window) and not yet marked `Taken`.
- **MISSED:** Scheduled time has passed beyond the active window and not yet marked `Taken`.

## Running Tests & Build Verification

- **Backend API Integration Tests** (requires local MongoDB):
  ```bash
  npm test --prefix server
  ```
- **Frontend Reminder Logic Tests:**
  ```bash
  node --test client/tests/*.test.js
  ```
- **Frontend Production Build:**
  ```bash
  npm run build --prefix client
  ```
