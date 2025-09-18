# PartnerEdge - Customer Relationship Management System

## Overview

PartnerEdge is a modern web-based Customer Relationship Management (CRM) system built with a full-stack TypeScript architecture. The application provides comprehensive tools for managing contacts, tracking deals through sales pipelines, analyzing performance metrics, and maintaining customer relationships. It features a clean, responsive interface built with React and shadcn/ui components, backed by a robust Express.js API and PostgreSQL database.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for data visualization
- **Build Tool**: Vite with custom configuration for development and production

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API design
- **Middleware**: Custom logging, JSON parsing, and error handling
- **Development**: Hot reload with Vite integration in development mode

### Data Storage Architecture
- **Database**: PostgreSQL (configured for production)
- **ORM**: Drizzle ORM for type-safe database operations
- **Migrations**: Drizzle Kit for schema migrations
- **Connection**: Neon Database serverless connection in production
- **Development**: In-memory storage implementation for development/testing

## Key Components

### Database Schema
The system uses three main entities:
- **Contacts**: Customer information including name, email, company, position, phone, status, and notes
- **Deals**: Sales opportunities with title, value, stage, probability, and associated contact
- **Activities**: Interaction history including calls, emails, meetings, and notes

### API Endpoints
- **Contacts Management**: CRUD operations for contact management
- **Deals Pipeline**: CRUD operations for sales opportunities
- **Activities Tracking**: Creation and retrieval of customer interactions
- **Analytics**: Aggregated metrics and reporting data

### UI Components
- **Dashboard**: Overview with key metrics and recent activities
- **Contacts Page**: Contact management with search, filtering, and CRUD operations
- **Pipeline Page**: Visual sales pipeline with drag-and-drop functionality
- **Analytics Page**: Charts and metrics for performance analysis
- **Layout Components**: Responsive sidebar navigation and header

## Data Flow

1. **Client Requests**: React components use TanStack Query for API calls
2. **API Processing**: Express.js routes handle requests with validation using Zod schemas
3. **Data Layer**: Drizzle ORM manages database operations with type safety
4. **Response**: JSON responses sent back to client with error handling
5. **State Updates**: TanStack Query manages caching and optimistic updates
6. **UI Updates**: React components re-render based on state changes

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Production PostgreSQL connection
- **drizzle-orm & drizzle-kit**: Database ORM and migration tools
- **@tanstack/react-query**: Server state management
- **react-hook-form & @hookform/resolvers**: Form handling and validation
- **zod**: Schema validation and type inference
- **wouter**: Lightweight client-side routing

### UI Dependencies
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **recharts**: React charting library
- **lucide-react**: Icon library
- **class-variance-authority**: Component variant management

### Development Dependencies
- **tsx**: TypeScript execution for development
- **esbuild**: Fast bundling for production server
- **@replit/vite-plugin-***: Replit-specific development tools

## Deployment Strategy

### Development Environment
- **Command**: `npm run dev`
- **Server**: Express.js with Vite middleware for hot reloading
- **Database**: In-memory storage for rapid development
- **Port**: 5000 (configurable via environment)
- **Features**: Runtime error overlay, file watching, source maps

### Production Build
- **Client Build**: Vite builds React app to `dist/public`
- **Server Build**: esbuild bundles server code to `dist/index.js`
- **Command**: `npm run build` followed by `npm run start`
- **Database**: PostgreSQL via DATABASE_URL environment variable
- **Deployment**: Configured for Replit autoscale deployment

### Environment Configuration
- **DATABASE_URL**: Required for production PostgreSQL connection
- **NODE_ENV**: Controls development/production behavior
- **Build Process**: Separate build steps for client and server code
- **Asset Serving**: Static file serving for production builds

## Changelog

Changelog:
- June 13, 2025. Initial setup
- June 13, 2025. Removed Tasks and Settings navigation tabs to streamline the CRM interface
- June 13, 2025. Added phone dialer page with Twilio integration middleware for making calls from CRM
- June 13, 2025. Added calendar page with Google Calendar integration setup and event management functionality
- September 18, 2025. Fixed dashboard bug showing fake percentage increases when no data exists - removed all mock/placeholder data and hardcoded percentages
- September 18, 2025. Discussed Teams calendar integration - user opted to dismiss the Outlook integration and requested manual Microsoft Graph API setup instead

## User Preferences

Preferred communication style: Simple, everyday language.