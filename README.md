# University Portal - Academic & Hostel Management System

A comprehensive university management system built with React, TypeScript, Express.js, and PostgreSQL. This system provides role-based access for students, faculty, and administrators to manage academic courses, hostel services, and administrative tasks.

## Features

### Student Portal
- **Academic Management**: Course registration, assignment submissions, grade tracking, attendance monitoring
- **Hostel Services**: Leave applications, mess subscription management, room transfer requests, complaint filing
- **Dashboard**: Personal statistics, upcoming deadlines, recent activities

### Faculty Portal
- **Course Management**: Create and manage courses, handle student enrollments
- **Grade Management**: Grade assignments, track student performance, manage attendance
- **Student Roster**: View and manage enrolled students

### Admin Portal
- **User Management**: Create and manage student/faculty accounts
- **Request Approvals**: Review and approve leave applications, room transfers, document requests
- **System Analytics**: Monitor system usage, track complaints, manage hostel occupancy

## Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **UI Components**: Shadcn/ui + Radix UI + Tailwind CSS
- **Authentication**: Session-based with bcrypt password hashing
- **State Management**: TanStack React Query
- **Routing**: Wouter

## Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- npm or yarn

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

1. Create a PostgreSQL database
2. Create a `.env` file in the root directory:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/university_portal
PGHOST=localhost
PGPORT=5432
PGUSER=your_username
PGPASSWORD=your_password
PGDATABASE=university_portal
```

3. Push the database schema:

```bash
npm run db:push
```

### 3. Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5000`

### 4. Production Build

1. Build the frontend:

```bash
npm run build
```

2. Start the production server:

```bash
npm start
```

## Default Demo Accounts

The system comes with pre-configured demo accounts:

- **Student**: username `student` / password `password`
- **Faculty**: username `faculty` / password `password`  
- **Admin**: username `admin` / password `password`

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utility functions
├── server/                # Express backend
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Data storage layer
│   └── db.ts             # Database connection
├── shared/               # Shared types and schemas
│   └── schema.ts         # Database schema definitions
├── package.json          # Dependencies and scripts
└── vite.config.ts        # Build configuration
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Academic Management
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create new course
- `GET /api/enrollments` - Get student enrollments
- `POST /api/enrollments` - Enroll in course

### Hostel Services
- `GET /api/leave-applications` - Get leave applications
- `POST /api/leave-applications` - Submit leave application
- `GET /api/room-transfers` - Get room transfer requests
- `POST /api/room-transfers` - Submit room transfer request

### Administrative
- `GET /api/users` - Get all users (admin only)
- `PUT /api/users/:id` - Update user (admin only)
- `GET /api/requests` - Get pending requests (admin only)

## Database Schema

The system uses the following main entities:

- **Users**: Basic user accounts with role-based access
- **Students/Faculty**: Extended profiles for academic users
- **Courses**: Academic course management
- **Enrollments**: Student-course relationships
- **Assignments**: Course assignments and submissions
- **Leave Applications**: Hostel leave requests
- **Room Transfers**: Room change requests
- **Complaints**: Student complaint system

## Deployment

### Using PM2 (Recommended)

1. Install PM2 globally:
```bash
npm install -g pm2
```

2. Start the application:
```bash
pm2 start npm --name "university-portal" -- start
```

### Using Docker

1. Build the Docker image:
```bash
docker build -t university-portal .
```

2. Run the container:
```bash
docker run -p 5000:5000 -e DATABASE_URL=your_db_url university-portal
```

### Environment Variables

Required environment variables for production:

- `DATABASE_URL`: PostgreSQL connection string
- `NODE_ENV`: Set to "production"
- `PORT`: Server port (default: 5000)

## Security Considerations

- All passwords are hashed using bcrypt
- Session-based authentication with secure cookies
- SQL injection protection via Drizzle ORM
- Input validation using Zod schemas
- CORS configuration for production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational and institutional use.

## Support

For technical support or questions about deployment, please refer to the documentation or contact the development team.