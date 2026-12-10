# UserSphere – User Management System

A responsive user-management dashboard built with Node.js, Express, MongoDB, Mongoose and vanilla JavaScript.

## Features
- Register and sign in with JWT authentication
- Password hashing with bcrypt
- Admin and member roles
- Admin-only user directory and CRUD operations
- Search and pagination
- Update your own profile
- Active/inactive account status
- Responsive dashboard layout
- Basic security middleware and login rate limiting

## Requirements
- Node.js 18 or later
- MongoDB Community Server running locally, or a MongoDB Atlas connection

## Setup (Windows / VS Code)
1. Extract this project folder.
2. Open the `UserSphere` folder in VS Code.
3. In the VS Code terminal run:
   ```bash
   npm install
   ```
4. Copy `.env.example` and rename the copy to `.env`.
5. Open `.env` and set a long random `JWT_SECRET`. For local MongoDB, keep:
   `MONGODB_URI=mongodb://127.0.0.1:27017/usersphere`
6. Create the first admin:
   ```bash
   npm run seed:admin
   ```
7. Start the server:
   ```bash
   npm run dev
   ```
8. Open `http://localhost:5000`.

Default admin credentials from `.env.example`:
- Email: `admin@usersphere.com`
- Password: `Admin@12345`

Change the admin password and JWT secret before using this outside a local demo.

## API overview
- `POST /api/auth/register` – create member account
- `POST /api/auth/login` – sign in
- `GET /api/users/me` – current profile (JWT)
- `PATCH /api/users/me` – update own name (JWT)
- `GET /api/users?page=1&limit=8&search=` – list users (admin)
- `POST /api/users` – create user (admin)
- `PATCH /api/users/:id` – update user role/status/name (admin)
- `DELETE /api/users/:id` – delete user (admin)
- `GET /api/health` – health check

## Notes
The first admin is created with the seed script. Public registration always creates a member account.
