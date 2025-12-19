# Complaint Management System

A full-stack web application for managing customer complaints with role-based access control.

## Features

- **User Authentication**: Secure login and registration system
- **Role-Based Access**: Three user roles (Admin, Staff, User)
- **Complaint Management**: Create, view, update, and track complaints
- **Status Tracking**: Track complaint status (Pending, In Progress, Resolved, Closed)
- **Dashboard**: Real-time statistics and overview
- **Modern UI**: Responsive design with a clean interface

## Tech Stack

### Backend
- Node.js & Express.js
- SQLite Database
- JWT Authentication
- bcryptjs for password hashing

### Frontend
- React.js
- React Router
- Axios for API calls
- Modern CSS with responsive design

## Installation

1. Install dependencies:
```bash
npm run install-all
```

2. Create a `.env` file in the root directory:
```
JWT_SECRET=your-secret-key-here
PORT=5000
```

3. Start the development server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000` and frontend on `http://localhost:3000`

## Default Users

After first run, you can register new users. The first registered user will have admin privileges.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Complaints
- `GET /api/complaints` - Get all complaints (filtered by role)
- `POST /api/complaints` - Create a new complaint
- `GET /api/complaints/:id` - Get complaint by ID
- `PUT /api/complaints/:id` - Update complaint
- `DELETE /api/complaints/:id` - Delete complaint (admin only)

## User Roles

- **Admin**: Full access to all complaints and user management
- **Staff**: Can view and update all complaints
- **User**: Can create and view only their own complaints

