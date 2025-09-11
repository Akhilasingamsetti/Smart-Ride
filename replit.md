# MBU AutoConnect - Smart Campus Transportation

## Overview

MBU AutoConnect is a mobile-first auto booking platform designed specifically for campus transportation at MBU (Mohan Babu University). The platform connects students with auto drivers for trips to popular destinations like Tirupati Temple, railway stations, shopping malls, and other campus locations. It features real-time tracking, transparent pricing, driver profiles with ratings, and live booking status updates. The system is built as a full-stack web application with a React frontend and Express backend, designed with a ride-sharing experience similar to Uber/Ola but tailored for campus use.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite for development and building
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with custom design tokens supporting dark/light themes
- **Mobile-First Design**: Responsive layout with bottom navigation and touch-optimized components

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful endpoints with WebSocket support for real-time features
- **Session Management**: Express sessions with PostgreSQL session store
- **Real-time Communication**: WebSocket server for live booking updates and location tracking

### Data Storage
- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Schema Management**: Drizzle Kit for migrations and schema synchronization
- **Session Storage**: PostgreSQL-based session store using connect-pg-simple

### Key Data Models
- **Users**: Supports both students and drivers with role-based functionality
- **Drivers**: Extended profiles with vehicle details, ratings, and availability status
- **Bookings**: Complete booking lifecycle from pending to completed with fare tracking
- **Destinations**: Predefined popular campus locations with categories and coordinates

### Authentication & Authorization
- **Authentication Method**: Phone-based registration and login for both students and drivers
- **Session Management**: Server-side sessions with secure cookie storage
- **Role-Based Access**: Separate interfaces and permissions for students vs drivers

### Real-time Features
- **WebSocket Integration**: Live booking status updates and location tracking
- **Connection Management**: Persistent WebSocket connections with automatic reconnection
- **Broadcasting**: Targeted message delivery based on user roles and booking relationships

### Development Environment
- **Build System**: Vite with TypeScript, PostCSS, and Tailwind CSS processing
- **Development Server**: Hot module replacement with error overlay for debugging
- **Code Quality**: TypeScript strict mode with comprehensive type checking

## External Dependencies

### UI and Styling
- **Radix UI**: Comprehensive set of accessible React components for complex UI patterns
- **Tailwind CSS**: Utility-first CSS framework with custom design system configuration
- **Lucide React**: Icon library providing consistent iconography throughout the application
- **Class Variance Authority**: Type-safe utility for managing component variants

### Database and ORM
- **Neon Database**: Serverless PostgreSQL database with automatic scaling
- **Drizzle ORM**: Type-safe database operations with schema-first development
- **Connect PG Simple**: PostgreSQL session store for Express sessions

### Development and Build Tools
- **Vite**: Fast development server and build tool with optimized bundling
- **esbuild**: Fast JavaScript bundler for production server builds
- **TypeScript**: Static type checking and enhanced developer experience

### Form and Validation
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: Runtime type validation and schema definition
- **Hookform Resolvers**: Integration between React Hook Form and Zod validation

### Utility Libraries
- **Date-fns**: Date manipulation and formatting utilities
- **Nanoid**: Secure URL-friendly unique ID generation
- **CLSX/Tailwind Merge**: Utility functions for conditional CSS class management

### Future Integrations
- **Stripe**: Payment processing infrastructure (dependencies already included)
- **Maps API**: Location services and routing (to be implemented)
- **Push Notifications**: Real-time notification delivery (WebSocket foundation in place)