# Overview

This is a comprehensive university portal web application built with React and Express.js, designed to manage academic and hostel services for students, faculty, and administrators. The system provides role-based access to features like course management, grade tracking, hostel services, leave applications, and administrative functions.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for client-side routing with role-based navigation
- **Authentication**: Context-based auth provider with localStorage persistence
- **Component Structure**: Modern component composition with custom hooks for reusable logic

## Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Session-based auth with bcrypt for password hashing
- **API Design**: RESTful endpoints with structured error handling and request logging
- **Database Schema**: PostgreSQL with comprehensive tables for users, students, faculty, courses, assignments, and hostel management

## Database Design
- **User Management**: Role-based user system (student/faculty/admin) with profile tables
- **Academic System**: Courses, enrollments, assignments, submissions, and grading
- **Hostel Services**: Leave applications, room transfers, mess subscriptions, and complaints
- **Document Management**: Request tracking for transcripts and certificates

## Authentication & Authorization
- **Role-based Access Control**: Three distinct user roles with different feature access
- **Session Management**: Secure login/logout with encrypted password storage
- **Route Protection**: Frontend guards based on authentication status and user roles

## External Dependencies

- **Database**: PostgreSQL via Neon Database (serverless PostgreSQL)
- **UI Components**: Radix UI primitives for accessible component foundation
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Development Tools**: Vite for fast development and building, ESBuild for server compilation
- **Type Safety**: TypeScript throughout the stack with Zod for schema validation
- **Session Storage**: PostgreSQL session store via connect-pg-simple
- **Icons**: Lucide React for consistent iconography