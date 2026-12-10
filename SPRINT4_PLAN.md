# Sprint 4 Backend Plan — NepalPulse

## Team Assignments
- **Rajip (Scrum Master)**: Backend coordination, Express app (`server.js`), `package.json`, `.env.example`, `.gitignore`, error middleware (`middleware/errorHandler.js`).
- **Prateek**: PostgreSQL connection pool (`config/db.js`), database schema (`config/schema.sql`), and DB initializer (`config/initDb.js`).
- **Aayusha**: User registration, login, profile, and JWT middleware (`models/userModel.js`, `middleware/authMiddleware.js`, `controllers/authController.js`, `routes/authRoutes.js`).
- **Subechha**: Donation request creation, listing, editing, and evidence upload (`middleware/uploadMiddleware.js`, `models/requestModel.js`, `controllers/requestController.js`, `routes/requestRoutes.js`).

## API Endpoints
- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/auth/profile`
- `PUT /api/auth/password`
- `GET /api/requests`
- `GET /api/requests/my`
- `GET /api/requests/:id`
- `POST /api/requests` (multipart/form-data with `evidence` files)
- `PUT /api/requests/:id`
- `PATCH /api/requests/:id/close`
