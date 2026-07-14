# Architecture Documentation

LedgerIQ is built using a strict layered monolithic architecture on the backend, decoupled via a monorepo setup from the React frontend.

## Backend Layers

The backend enforces separation of concerns through the following layers:

1. **Routes (`/routes`)**: The entry points of the API. Maps HTTP verbs and endpoints to specific controllers. Uses a `catchAsync` wrapper to automatically pipe unhandled rejections to the error middleware.
2. **Controllers (`/controllers`)**: Responsible solely for extracting data from the HTTP request (params, body, query), validating it (via Zod), passing it to the Service layer, and formatting the HTTP response. Business logic is strictly prohibited here.
3. **Services (`/services`)**: The core of the application. Contains all business logic, orchestrates cross-domain tasks (e.g., updating a budget when a transaction is created), and interacts with the Smart Insights Engine.
4. **Repositories (`/repositories`)**: The data access layer. Abstracts all Prisma ORM calls. This isolates the database dependency, allowing the Service layer to remain agnostic of the underlying database schema implementation.
5. **Database (Prisma + SQLite)**: The persistent storage layer.

## Smart Insights Engine

To provide actionable financial intelligence without the latency, non-determinism, and cost of a Large Language Model, LedgerIQ implements a custom deterministic engine (`/intelligence`).
- `FinancialHealth`: Computes a 0-100 score based on budget utilization and savings rate.
- `TrendAnalyzer`: Aggregates categorization metrics and weekday vs. weekend splits.
- `NotificationRules`: Triggers internal alerts for large transactions and budget thresholds.
- `InsightGenerator`: Consolidates the above modules into human-readable insight strings.

## Frontend Architecture

The frontend is a React 19 application built with Vite.
- **State Separation**: `TanStack Query` exclusively manages server state (caching, deduplication, optimistic updates). `Zustand` exclusively manages global UI state (Theme, Sidebar toggles).
- **Component Design**: Uses a composite component pattern based on `shadcn/ui` and Radix UI primitives.
- **Routing**: Client-side routing managed by `react-router-dom` with a persistent `AppLayout`.
