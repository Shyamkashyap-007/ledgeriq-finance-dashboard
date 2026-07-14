# API Documentation

All API endpoints are prefixed with `/api`.

## Global Conventions
- **Success Response**: `{ status: 'success', data: any }`
- **Error Response**: `{ status: 'error', message: string, timestamp: string, requestId: string, errors?: array }`

## Transactions

### `GET /api/transactions`
Retrieves all transactions ordered by date descending.

### `POST /api/transactions`
Creates a new transaction.
- **Body**: 
  - `title` (string, required, max 100)
  - `amount` (number, required, positive)
  - `type` (string, required, "INCOME" | "EXPENSE")
  - `category` (string, required)
  - `date` (string/datetime, required, not future)
  - `notes` (string, optional)

### `PUT /api/transactions/:id`
Updates an existing transaction.
- **Body**: Same as POST.

### `DELETE /api/transactions/:id`
Deletes a transaction.

## Dashboard & Analytics

### `GET /api/summary`
Retrieves aggregated dashboard data. (Cached for 5 minutes).
- **Returns**: `{ balance, income, expense, budget: { limit, spent, remaining } }`

### `GET /api/insights`
Retrieves generated smart insights strings. (Cached for 5 minutes).
- **Returns**: `[ "Insight 1", "Insight 2" ]`

## Budget

### `GET /api/budget`
Retrieves the current budget settings.

### `PUT /api/budget`
Updates the monthly budget limit.
- **Body**:
  - `monthlyLimit` (number, required, positive)

## Notifications

### `GET /api/notifications`
Retrieves all internal notifications.

### `PATCH /api/notifications/:id/read`
Marks a specific notification as read.

### `PATCH /api/notifications/mark-all-read`
Marks all notifications as read.
