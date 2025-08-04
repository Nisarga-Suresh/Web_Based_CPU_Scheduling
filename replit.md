# CPU Scheduling Simulator

## Overview

This is a full-stack web application that simulates and visualizes different CPU scheduling algorithms. The application allows users to input process details, run simulations for various scheduling algorithms (FCFS, SJF, Round Robin, and Priority), and compare their performance through interactive visualizations including Gantt charts and performance metrics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Extensive use of shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming support
- **State Management**: React hooks for local state, TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation resolvers

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with two main endpoints:
  - `POST /api/simulation` - Run individual algorithm simulations
  - `POST /api/simulation/compare` - Compare all algorithms simultaneously
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **Validation**: Zod schemas for request/response validation

### Simulation Engine
- **Algorithms Implemented**:
  - First Come First Serve (FCFS)
  - Shortest Job First (SJF) - Non-preemptive
  - Shortest Remaining Time First (SRTF) - Preemptive SJF
  - Round Robin (RR) with configurable time quantum
  - Priority Scheduling - Non-preemptive
  - Priority Scheduling - Preemptive
- **Output Metrics**: Completion time, turnaround time, waiting time, response time, and averages
- **Visualization Data**: Gantt chart entries and execution step logs

### Data Models
- **Process Input**: Process ID, arrival time, burst time, and optional priority
- **Simulation Request**: Algorithm type, time quantum (for RR), and process list
- **Simulation Output**: Process results, performance metrics, Gantt chart data, and execution steps

### Development Tools
- **Database Schema**: Drizzle ORM with PostgreSQL configuration (ready for future persistence)
- **Build System**: Vite for frontend bundling, esbuild for backend compilation
- **Type Safety**: Shared TypeScript types between frontend and backend
- **Development Experience**: Hot module replacement, error overlays, and Replit-specific tooling

## External Dependencies

### Core Runtime Dependencies
- **@neondatabase/serverless**: PostgreSQL database client for Neon (configured but not actively used)
- **drizzle-orm**: Type-safe database ORM with Zod integration
- **@tanstack/react-query**: Server state management and caching
- **zod**: Runtime type validation and schema definition

### UI Component Libraries  
- **@radix-ui/react-***: Comprehensive set of accessible, unstyled UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for managing conditional CSS classes
- **lucide-react**: Icon library

### Form and Validation
- **react-hook-form**: Performance-focused form library
- **@hookform/resolvers**: Integrations for external validation libraries

### Development and Build Tools
- **vite**: Fast development server and build tool
- **tsx**: TypeScript execution engine for Node.js
- **wouter**: Minimalist router for React applications
- **@replit/vite-plugin-***: Replit-specific development enhancements

### Styling and Utilities
- **clsx**: Utility for constructing className strings
- **date-fns**: Date manipulation library
- **cmdk**: Command palette component library