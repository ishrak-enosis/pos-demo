# POS Backend & Dashboard Module

This directory contains the Point-of-Sale (POS) backend gateway and the corresponding cashier and kitchen dashboard interfaces. It serves as an integration layer that ingests orders from the AI Voice Agent, adapts the payloads, and sends them to standard POS providers (Local SQLite, Square, or Toast).

## Project Structure

* **`server/`**: The backend Express application.
  * **`index.js`**: Core server hosting the REST APIs.
  * **`db.js`**: SQLite database setup and schema initialization.
  * **`adapter.js`**: Routing layer that maps incoming order payloads to the active POS provider.
  * **`providers/`**: Integration code for specific POS services:
    * `local.js`: Saves orders to the local SQLite database.
    * `square.js`: Prepares payload formatted for the Square Orders API.
    * `toast.js`: Prepares payload formatted for the Toast Order Management API.
* **Frontend Dashboards**:
  * **`App.jsx`**: Main React entry point routing between the dashboards.
  * **`CashierDashboard.jsx`**: Cashier interface to track order volumes, view bills, search order history, and transition order statuses.
  * **`KitchenDashboard.jsx`**: Kitchen display system (KDS) showing active orders queued for preparation.

---

## Getting Started

### Prerequisites
- Node.js (v18+)

### Installation
Navigate to the `pos-backend` directory and install dependencies:
```bash
npm install
```

### Configuration
Set the `POS_PROVIDER` environment variable to configure the active POS adapter:
* `local` (Default) - Stores orders in local SQLite database.
* `square` - Simulates Square Orders API integration.
* `toast` - Simulates Toast API integration.

On Windows (PowerShell):
```powershell
$env:POS_PROVIDER="local"
```

### Running the Application
The package scripts allow running the frontend, backend, or both concurrently.

* **Run Frontend and Backend (Recommended)**:
  ```bash
  npm run dev
  ```
  * Backend API: http://localhost:3001
  * Frontend App: http://localhost:5173

* **Run Backend Only**:
  ```bash
  npm run dev:backend
  ```

* **Run Frontend Only**:
  ```bash
  npm run dev:frontend
  ```

---

## API Endpoints

### 1. Ingest Order
* **Endpoint**: `POST /api/orders`
* **Description**: Receives order payloads from the Voice AI agent. It transforms the payload using the configured POS provider.
* **Payload Example**:
  ```json
  {
    "order_id": "1021",
    "source": "voice_ai",
    "line_items": [
      {
        "item_id": "item_001",
        "name": "Cheeseburger",
        "qty": 2,
        "unit_price": 5.99,
        "modifiers": []
      }
    ],
    "total": 11.98,
    "status": "OPEN",
    "fulfillment": "drive_thru"
  }
  ```

### 2. Fetch Orders
* **Endpoint**: `GET /api/orders`
* **Description**: Retrieves a history of all ingested orders (along with nested line items and modifiers), sorted descending by creation time.

### 3. Update Order Status
* **Endpoint**: `PATCH /api/orders/:id/status`
* **Description**: Updates the lifecycle status of a specific order (e.g., `New`, `Preparing`, `Ready`, `Complete`).
* **Payload**:
  ```json
  {
    "status": "Preparing"
  }
  ```

