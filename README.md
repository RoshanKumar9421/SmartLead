# Smart Leads Dashboard

A full-stack, production-ready Lead Management Dashboard built using the MERN stack with TypeScript. It allows users to register, login, manage leads with advanced filtering/pagination, export leads to CSV, and includes Role-Based Access Control (RBAC).

## Tech Stack
- **Frontend**: React, TypeScript, Vite, TailwindCSS, React Router v6, React Query, Axios, React Hook Form + Zod.
- **Backend**: Node.js, Express, TypeScript, MongoDB + Mongoose, JWT, express-validator.
- **DevOps**: Docker, Docker Compose.

## Folder Structure
- `/client` - Contains the React Vite frontend app
- `/server` - Contains the Node.js Express backend app
- `docker-compose.yml` - Root orchestration file

## Features
- **Authentication**: JWT-based authentication with Login and Register functionality.
- **Role-Based Access Control**: `admin` and `sales` roles. Admins can manage all leads and export them; sales users manage only their own leads.
- **Leads Management**: CRUD operations with pagination, sorting, status/source filtering, and debounced text search.
- **UI/UX**: Responsive TailwindCSS design with Dark Mode, Toast notifications, and loading skeletons.
- **Export**: Admins can export all leads to CSV.

## Setup Instructions

### Local Development Setup

1. **Clone & Install**
   ```bash
   # Server
   cd server
   npm install
   cp .env.example .env
   
   # Client
   cd ../client
   npm install
   cp .env.example .env
   ```

2. **Run Environment Variables**
   - Ensure MongoDB is running locally or provide a MongoDB Atlas URI in `server/.env`.

3. **Start Development Servers**
   ```bash
   # In terminal 1 (Server)
   cd server
   npm run dev

   # In terminal 2 (Client)
   cd client
   npm run dev
   ```

### Docker Setup

1. Make sure Docker and Docker Compose are installed.
2. Run from the root directory:
   ```bash
   docker-compose up --build
   ```
3. Access the app at `http://localhost:3000`. Backend runs on `http://localhost:5000`.

## API Documentation

### Auth Routes (`/api/auth`)
- `POST /register`: Register a new user. Body: `{ name, email, password, role? }`.
- `POST /login`: Authenticate and get a JWT token. Body: `{ email, password }`.

### Lead Routes (`/api/leads`)
*Requires `Authorization: Bearer <token>`*
- `GET /`: Get paginated leads with filters (`page`, `limit`, `status`, `source`, `search`, `sort`).
- `POST /`: Create a lead. Body: `{ name, email, status?, source }`.
- `GET /:id`: Get a specific lead.
- `PUT /:id`: Update a specific lead. Body: `{ name?, email?, status?, source? }`.
- `DELETE /:id`: Delete a specific lead.
- `GET /export/csv`: Export all leads to CSV (*Admin only*).
