# CRM Lead Management System

Full-stack CRM with JWT authentication, role-based access (Admin/Customer/Engineer), and complete Lead CRUD with status tracking, notes, and follow-ups.

## Project Structure
```
CRM/
├── index.js                 # Express app entry point
├── .env                      # Environment variables
├── configs/auth.config.js    # JWT secret & expiry
├── models/
│   ├── user.model.js
│   └── lead.model.js
├── controllers/
│   ├── auth.controller.js
│   ├── user.controller.js
│   └── lead.controller.js
├── middlewares/
│   ├── verifyToken.js        # JWT auth + admin check
│   ├── verifyUserReqBody.js
│   └── verifyLeadReqBody.js
├── routes/
│   ├── auth.routes.js
│   ├── user.routes.js
│   └── lead.routes.js
└── frontend/                  # React + Vite app
    └── src/
        ├── pages/
        ├── components/
        ├── context/
        └── api/
```

## Issues Found & Fixed
1. **Invalid package versions** — `mongoose ^9.7.0`, `express ^5.2.1`, `jsonwebtoken ^9.0.3` don't exist. Downgraded to stable: mongoose 8.x, express 4.x, jwt 9.0.2. Added `cors`, `nodemon`.
2. **Folder/path casing bug** — `routes/auth.routes.js` required `../middlewares/verifyUserreqBody` but the folder was `Middlewares/verifyUserReqBody.js`. Fixed casing (Linux is case-sensitive).
3. **`configs/auth.config`** had no `.js` extension — fixed to `auth.config.js` and now reads secret/expiry from `.env`.
4. **`objectConverter.userResponse`** never `return`ed the result array — fixed.
5. **No JWT verification or admin middleware** — added `middlewares/verifyToken.js` with `verifyToken` and `isAdmin`.
6. **Token expiry of 120 seconds** — changed to 24h (configurable via `.env`).
7. **No CORS** — added `cors` middleware so the React frontend can call the API.
8. **No Lead model/CRUD/routes** — fully implemented.
9. **No frontend** — built complete React app (Vite) with all required pages.
10. **Missing global error/404 handlers** — added.

## Setup & Run

### Prerequisites
- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or update `.env`)

### Backend
```bash
cd CRM
npm install
npm run dev      # uses nodemon, or `npm start` for plain node
```
Server runs on **http://localhost:7777**. On first run, a default admin user is seeded:
- `userId: admin`
- `password: Welcome1`
- `userType: ADMIN`

### Frontend
```bash
cd CRM/frontend
npm install
npm run dev
```
App runs on **http://localhost:5173** and proxies `/crm/api` calls to the backend (port 7777).

## API Reference (base path: `/crm/api/v1`)

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/signup` | none | Register new user |
| POST | `/auth/signin` | none | Login, returns JWT |

**Signup**
```http
POST /crm/api/v1/auth/signup
Content-Type: application/json

{
  "name": "Jane Doe",
  "userId": "jane",
  "email": "jane@example.com",
  "password": "Password1",
  "userType": "CUSTOMER"
}
```

**Signin**
```http
POST /crm/api/v1/auth/signin
Content-Type: application/json

{
  "userId": "admin",
  "password": "Welcome1"
}
```
Response includes `accessToken`. Send it on subsequent requests as header:
```
x-access-token: <token>
```
(or `Authorization: Bearer <token>`)

### Users
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/users/me` | Token | Get own profile |
| GET | `/users` | Admin | List all users |

### Leads
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/leads` | Token | Create lead |
| GET | `/leads` | Token | List leads (search/filter/sort/paginate) |
| GET | `/leads/stats` | Token | Counts by status |
| GET | `/leads/follow-ups` | Token | Due follow-ups |
| GET | `/leads/:id` | Token | Get one lead |
| PUT | `/leads/:id` | Token | Update lead |
| PATCH | `/leads/:id/status` | Token | Update status only |
| DELETE | `/leads/:id` | Token | Delete lead |
| POST | `/leads/:id/notes` | Token | Add a note |

**Create Lead**
```http
POST /crm/api/v1/leads
x-access-token: <token>
Content-Type: application/json

{
  "name": "John Smith",
  "email": "john@acme.com",
  "phone": "9876543210",
  "company": "Acme Inc",
  "source": "Website",
  "status": "NEW",
  "followUpDate": "2026-06-20T10:00:00.000Z"
}
```

**List Leads (with query params)**
```http
GET /crm/api/v1/leads?page=1&limit=10&search=acme&status=NEW&sortBy=createdAt&order=desc
x-access-token: <token>
```

**Update Status**
```http
PATCH /crm/api/v1/leads/<leadId>/status
x-access-token: <token>
Content-Type: application/json

{ "status": "CONTACTED" }
```

**Add Note**
```http
POST /crm/api/v1/leads/<leadId>/notes
x-access-token: <token>
Content-Type: application/json

{ "text": "Called the client, will follow up next week." }
```

## Lead Statuses
`NEW` → `CONTACTED` → `FOLLOW_UP` → `CONVERTED` / `LOST`

## Frontend Pages
- `/login`, `/signup` — Auth
- `/dashboard` — Stats + pending follow-ups
- `/leads` — List with search, status filter, sortable columns, pagination
- `/leads/new`, `/leads/:id/edit` — Create/Edit form
- `/leads/:id` — Details, status change, notes
- `/users` — Admin-only user list
