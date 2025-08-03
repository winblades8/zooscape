# Zoo Administration Management System

## Overview

This is a comprehensive Zoo Administration Management System designed to digitize and streamline zoo operations through a three-level administrative hierarchy. The system replaces manual paperwork with digital forms and provides real-time monitoring capabilities for animal care, facility inspections, and administrative oversight. Built as a full-stack web application, it serves caretakers, supervisory officials, and executive members with role-based functionality for daily checklists, beat inspections, and comprehensive reporting.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query for server state management and caching
- **Forms**: React Hook Form with Zod validation for robust form handling
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL session store
- **API Design**: RESTful API with structured error handling and request logging
- **Development**: Hot module replacement via Vite integration

### Database Design
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Core Tables**: 
  - Users with role-based access (caretaker, supervisor, executive)
  - Daily checklists for animal care tracking
  - Beat inspections for facility safety monitoring
  - Activities for audit logging
  - Alerts for notification management
- **Data Validation**: Zod schemas shared between frontend and backend

### Authentication & Authorization
- **Session-based Authentication**: Server-side sessions with secure cookie storage
- **Role-based Access Control**: Three-tier system (caretaker, supervisor, executive)
- **Route Protection**: Middleware-based authentication for API endpoints
- **User Management**: Username/password authentication with profile management

### Responsive Design Strategy
- **Mobile-first Approach**: Tailwind CSS responsive utilities
- **Adaptive Layout**: Sidebar navigation with mobile hamburger menu
- **Touch-friendly Interface**: Optimized for mobile zoo worker usage
- **Progressive Enhancement**: Works across device types and screen sizes

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **PostgreSQL**: Primary relational database for all application data

### UI and Styling
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Radix UI**: Headless component primitives for accessibility
- **Lucide Icons**: Icon library for consistent visual elements
- **Shadcn/ui**: Pre-built component library with design system

### Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Static type checking and enhanced developer experience
- **ESBuild**: Fast bundling for production builds
- **PostCSS**: CSS processing with Autoprefixer

### Runtime Libraries
- **TanStack Query**: Data fetching, caching, and synchronization
- **React Hook Form**: Form management with validation
- **Zod**: Schema validation for runtime type safety
- **Date-fns**: Date manipulation and formatting utilities
- **Class Variance Authority**: Utility for component variant management

### Deployment Infrastructure
- **Replit**: Development and hosting environment
- **WebSocket Support**: Real-time capabilities via ws library
- **Environment Variables**: Configuration management for database connections