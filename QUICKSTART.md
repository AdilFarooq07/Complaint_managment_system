# Quick Start Guide

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn

## Installation Steps

1. **Install all dependencies:**
   ```bash
   npm run install-all
   ```

2. **Create environment file:**
   Create a `.env` file in the root directory with:
   ```
   JWT_SECRET=your-secret-key-here
   PORT=5000
   ```

3. **Start the application:**
   ```bash
   npm run dev
   ```
   This will start both the backend server (port 5000) and frontend React app (port 3000).

## Default Login Credentials

After the first run, a default admin user is created:
- **Email:** admin@example.com
- **Password:** admin123

## Features

### User Roles
- **Admin:** Full access to all complaints, can delete complaints, manage users
- **Staff:** Can view and update all complaints, assign complaints
- **User:** Can create and view only their own complaints

### Key Features
- User authentication (login/register)
- Create, view, update complaints
- Filter complaints by status, category, priority
- Dashboard with statistics
- Role-based access control
- Responsive design

## Project Structure

```
complaint/
├── server/           # Backend API
│   ├── config/       # Database configuration
│   ├── middleware/   # Authentication middleware
│   └── routes/       # API routes
├── client/           # React frontend
│   └── src/
│       ├── components/
│       └── App.js
└── package.json      # Root package.json
```

## API Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `GET /api/complaints` - Get all complaints
- `POST /api/complaints` - Create complaint
- `GET /api/complaints/:id` - Get complaint by ID
- `PUT /api/complaints/:id` - Update complaint
- `DELETE /api/complaints/:id` - Delete complaint (admin only)
- `GET /api/complaints/stats/overview` - Get statistics

## Troubleshooting

1. **Port already in use:** Change the PORT in `.env` file
2. **Database errors:** Delete `complaints.db` file and restart the server
3. **CORS errors:** Make sure backend is running on port 5000

