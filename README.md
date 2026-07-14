# LedgerIQ – Finance Intelligence Dashboard

## Overview

LedgerIQ is a full-stack Finance Intelligence Dashboard designed to help users manage and understand their personal finances. Instead of functioning as a traditional expense tracker, LedgerIQ provides meaningful financial insights through analytics, notifications, and a custom Smart Insights Engine.

The project was developed with a strong emphasis on clean architecture, maintainable code, responsive user experience, and production-ready engineering practices.

---

## Features

### Dashboard
- Financial Health Score
- Current Balance Overview
- Income & Expense Summary
- Budget Progress
- Recent Transactions
- Smart Insights
- Interactive Charts

### Transaction Management
- Create Transaction
- View Transactions
- Edit Transaction
- Delete Transaction
- Undo Delete
- Search
- Filter
- Sort
- Pagination

### Analytics
- Expense Breakdown
- Income vs Expense Analysis
- Monthly Spending Trends
- Weekly Activity Charts
- Interactive Data Visualization

### Notifications
- Budget Alerts
- Large Expense Notifications
- Monthly Summary Notifications
- Mark as Read / Mark All as Read

### Production Features
- Responsive Design
- Dark Mode
- Skeleton Loading
- Toast Notifications
- Optimistic Updates
- Form Validation
- Centralized Error Handling
- Lightweight Server-side Caching

---

## Unique Feature – Smart Insights Engine

The core feature of LedgerIQ is the **Smart Insights Engine**, which analyzes transaction history using deterministic business rules instead of external AI services.

It automatically generates useful financial insights such as:

- Financial Health Score
- Spending Trend Analysis
- Budget Health
- Highest Spending Category
- Savings Analysis
- Monthly Comparisons
- Personalized Financial Recommendations

This approach keeps the application fast, predictable, and independent of third-party AI APIs while still delivering intelligent financial recommendations.

---

## Technology Stack

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Zustand
- React Hook Form
- Zod
- Framer Motion
- Recharts
- Axios

### Backend
- Node.js
- Express.js
- TypeScript
- Prisma ORM

### Database
- SQLite

---

## Project Architecture

The application follows a layered architecture to maintain clear separation of responsibilities.

- Routes
- Controllers
- Services
- Repositories
- Prisma ORM
- SQLite Database

This structure keeps business logic independent from HTTP handling and database access, making the project easier to maintain and extend.

---

## AI Usage

AI tools were used to accelerate repetitive development tasks such as project setup, boilerplate generation, API scaffolding, and initial component creation.

The overall architecture, folder structure, Smart Insights Engine, caching strategy, backend design, business logic, user experience improvements, and engineering decisions were planned, reviewed, and refined manually.

During development, AI-generated code was evaluated and improved by removing duplicate logic, strengthening separation of concerns, refining the UI, and improving maintainability.

---

## Running the Project

### Prerequisites

Before running the application, ensure the following are installed:

- Node.js (v18 or later)
- npm
- Git

### Installation

1. Clone the repository.

```bash
git clone <repository-url>
cd ledgeriq
```

2. Install all dependencies (root, client, and server via npm workspaces).

```bash
npm install
```

3. Generate the Prisma Client.

```bash
npm run db:migrate --workspace=server
```

4. Seed the database with sample data (optional).

```bash
npm run db:seed --workspace=server
```

5. Start both the backend and frontend development servers.

```bash
npm run dev
```

This single command starts both servers concurrently:
- **Frontend** (React + Vite): http://localhost:3000
- **Backend** (Express): http://localhost:5000

Press `Ctrl+C` to stop both servers.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start both frontend and backend concurrently |
| `npm run dev:client` | Start only the React frontend |
| `npm run dev:server` | Start only the Express backend |
| `npm run build` | Build both client and server |
| `npm run db:migrate` | Run Prisma database migrations |
| `npm run db:seed` | Seed the database with sample data |

---

## Future Improvements

- Multi-user support
- Cloud database integration
- Recurring transactions
- CSV import and export
- Progressive Web App (PWA)
- Advanced financial reports
- Unit and integration testing

---

## Acknowledgements

This project was built using modern open-source technologies including React, Express, Prisma, SQLite, Tailwind CSS, TanStack Query, Framer Motion, Recharts, and other community-driven libraries.

---

## Author

Developed as part of the **Bytex Software Engineering Challenge**, focusing on clean software architecture, production-ready engineering practices, and delivering a polished user experience.