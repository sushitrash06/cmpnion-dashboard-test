# CMPNION Hotel Dashboard

## Project Overview

CMPNION is a modern, responsive hotel management dashboard designed to streamline hotel operations. The platform enables hotel staff to effortlessly manage guest stays, track orders (room service, housekeeping, amenities), view real-time analytics, and receive instant notifications. The goal of this dashboard is to provide a comprehensive, intuitive, and performant tool for hotel administrators to oversee daily operations.

## Key Features

- **Authentication & Protected Routes**: A mock login system that secures the dashboard routes using a higher-order `ProtectedRoute` component.
- **Responsive Mobile Navigation**: Optimized layout with a mobile hamburger menu (`Sheet` from Shadcn) and horizontally scrollable tables.
- **Dark Mode**: A seamlessly integrated theme toggle that persists via local storage using `next-themes`.
- **Pagination & Filters**: URL-based search and filter states (`useUrlFilters`) for robust shareability and persistence.
- **Optimistic UI Updates**: Immediate visual feedback for state mutations using React Query's `onMutate`.
- **Advanced Data Visualisation**: Comprehensive charts and KPIs using Recharts.
- **Unit & Component Testing**: Fast tests using Bun's native test runner and `@happy-dom/global-registrator`.

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 + Shadcn UI (Radix UI primitives)
- **State Management & Data Fetching**: React Query (TanStack Query) + React Context (for local UI states like themes)
- **Routing**: React Router DOM (v7)
- **Forms & Validation**: React Hook Form + Zod
- **Icons**: Lucide React
- **Date Formatting**: `date-fns`
- **Charts**: Recharts
- **Package Manager & Runtime**: Bun

## Installation Instructions

1. Ensure you have [Bun](https://bun.sh/) installed on your machine.
2. Clone this repository to your local machine.
3. Navigate into the project directory:
   ```bash
   cd cmpnion-dashboard-test
   ```
4. Install the dependencies:
   ```bash
   bun install
   ```

## How to Run Locally with Bun

To start the development server with Hot Module Replacement (HMR):

```bash
bun run dev
```

The application will typically be available at `http://localhost:5173`. 

### Demo Login
Because this is a mock frontend application without a real backend, you can log in using **any email and password**. 
For example:
- **Email**: `admin@cmpnion.com`
- **Password**: `123456`

To build the project for production:
```bash
bun run build
```

To preview the production build locally:
```bash
bun run preview
```

## Running Tests

This project uses Bun's blazing-fast native test runner and `@happy-dom/global-registrator` for component testing.

To run the unit and component tests:

```bash
bun test
```

You can also run the TypeScript compiler to check for type errors and ensure type safety across the codebase:

```bash
bun run build
```
*(This runs `tsc -b` to verify types before building the Vite app).*

## Architectural Decisions

- **Feature-Based & Layer-Based Structure**: The `/src` directory is organized to maximize scalability and readability.
  - `/components`: Contains reusable UI components (`/ui` for Shadcn, `/shared` for generic components, `/orders`, `/guests` for feature-specific views).
  - `/pages`: Contains the main route views which act strictly as orchestrators. They compose components and pass down props without handling complex business logic.
  - `/hooks`: Custom hooks encapsulating business logic, data fetching, and complex state management (e.g., `useOrderModals`, `useUrlFilters`).
  - `/api`: The service layer that handles all simulated backend communication.
- **Component Reusability**: Components like `OrderTable`, `OrderFilters`, and `Pagination` are highly modularized, ensuring they adhere to the Single Responsibility Principle. 
- **Type Safety**: Strong typing is enforced using strict TypeScript interfaces (`types/`) and Zod schemas for runtime validation at the form level. We strictly avoid `any`.

## State Management Approach

- **Server State**: Managed exclusively by **React Query (`@tanstack/react-query`)**. It handles caching, background fetching, loading states, and data mutations. This eliminates the need for messy `useEffect` data fetching and manual loading/error states.
- **URL State**: We utilize custom hooks (`useUrlFilters`) to bind filtering, searching, and pagination states to the URL Query Parameters (`useSearchParams`). This ensures that specific views (like filtered search results) are deep-linkable and persist across browser reloads.
- **Local Component State**: Complex local UI states (like multiple dialogs/drawers for Edit, Create, Delete actions) are extracted into custom hooks (e.g., `useOrderModals`, `useGuestModals`) to keep the page components clean and focused purely on orchestration.

## API / Data Approach

- **Mock API Service Layer**: Since this is a frontend assignment without a real backend, all API calls are abstracted into a service layer (`api/orderApi.ts`, `api/guestApi.ts`). 
- **Simulated Latency & Persistence**: These services use `setTimeout` to simulate network latency and use `localStorage` to persist data (Orders, Guests, Notifications) across page refreshes.
- **Data Transformation**: The service layer is responsible for taking raw data and returning it in a structured format (e.g., mapping arrays, calculating pagination metadata like `totalPages` and `totalItems`).
- **Real-Time Simulation**: Real-time events (like new orders arriving or SLA breaches) are simulated via polling and `setInterval` within specialized hooks (`useRealTimeOrders`, `useNotifications`), seamlessly integrating with React Query's cache invalidation mechanisms.
