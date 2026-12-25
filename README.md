# OpsLog

OpsLog is a deployment and incident log tracker for recording service versions, environments, health status, and notes in one dashboard.

## 1. Project Name and Description

OpsLog helps teams record and review operational events across development, staging, and production environments.

## 2. Features and Functionality

- Create, view, edit, and delete deployment or incident logs.
- Search logs by service name or version.
- Filter by environment (`dev`, `staging`, `prod`) and status (`healthy`, `degraded`, `down`).
- View total, healthy, degraded, and down log counts.
- Validate required service names and versions, status/environment values, and notes length.
- Paginate-free list response capped at the latest 200 logs.
- Responsive dark dashboard with inline form validation and error states.

## 3. Technologies Used

- **Frontend:** React, Vite, Axios, and Lucide icons
- **Backend:** Node.js, Express, and Mongoose
- **Database:** MongoDB

## 4. Application Architecture

```text
backend/
  config/db.js                 MongoDB connection
  models/Log.js                Mongoose schema and field validation
  controllers/logController.js CRUD and filtered list handlers
  routes/logRoutes.js          /api/logs route declarations
  middleware/errorHandler.js  Not-found and JSON error responses
  server.js                    Express configuration and startup
frontend/
  src/App.jsx                  Dashboard, filters, and log table
  src/components/               Summary cards and create/edit form
  src/services/api.js           Axios API client
  src/index.css                 Dashboard and modal styles
screenshots/                    README dashboard captures
```

The browser stores filter state in the React dashboard and sends it through the Axios client to `GET /api/logs`. Express applies the filters, Mongoose queries MongoDB, and the returned records populate the dashboard and summary cards. Create, edit, and delete actions use the same API client and route set.

## 5. Setup and Installation

Requirements: Node.js (22 or newer), npm, and a running MongoDB instance.

1. Clone the repository and enter it:

   ```sh
   git clone https://github.com/PJAYANTH2006/OosLogs.git
   cd OosLogs
   ```

2. Install backend dependencies and configure MongoDB:

   ```sh
   cd backend
   npm install
   ```

   Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`) and set `MONGO_URI` to your MongoDB connection string. `PORT` defaults to `5000`.

3. In a separate terminal, install frontend dependencies:

   ```sh
   cd frontend
   npm install
   ```

   The frontend uses `http://localhost:5000/api` by default. To use a different backend URL, set `VITE_API_URL` in a local `frontend/.env` file.

## 6. Run the Application

Start the backend from `backend/`:

```sh
npm run dev
```

Start the frontend from `frontend/`:

```sh
npm run dev
```

Open the Vite URL printed in the frontend terminal. The API is mounted at `/api/logs`; the backend health endpoint is `/health`.

Available log routes:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/logs` | List up to 200 logs; accepts `search`, `environment`, and `status` query parameters |
| POST | `/api/logs` | Create a log |
| GET | `/api/logs/:id` | Read a log |
| PUT/PATCH | `/api/logs/:id` | Update a log with schema validation |
| DELETE | `/api/logs/:id` | Delete a log |

## 7. Screenshots and Demonstration

The captures below show the dashboard's empty state and a populated log table. A live demo is not currently published.

![OpsLog empty dashboard](screenshots/dashboard.png)

![OpsLog dashboard with logs](screenshots/logs.png)

## 8. AI Development Experience

I used the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) as an iterative coding assistant for scaffolding and refining the application. I reviewed generated code, checked it against the frontend/backend contract, and independently tested or corrected issues before treating the work as complete.

## 9. Testing and Debugging

Code0-assisted tasks and verification:

1. **Mongoose schema and MongoDB connection:** Used Code0 to scaffold the `Log` schema and connection helper. Verified the enum, trimming, required-field, and notes-length rules, then configured the local connection after noticing the first startup loaded no environment variables. The result was a validated data model and local MongoDB connection.
2. **Express MVC API and error middleware:** Used Code0 to scaffold CRUD handlers, filtering, routes, and JSON errors. Checked health and route behavior, corrected the health URL expectation to `/health`, and verified error middleware ordering and update validators.
3. **API client and summary cards:** Used Code0 for the Axios methods and status cards. Rejected drafts with an incorrect environment-variable API, invalid icon names, or missing response unwrapping; verified the `import.meta.env` configuration and API response handling.
4. **Dashboard, modal, and styling:** Used Code0 to generate the dashboard and form UI. Verified dependencies, installed the missing Axios and Lucide packages, and split work into smaller prompts after an initial timeout left files unwritten.
5. **End-to-end QA fixes:** During QA, found that the create handler expected legacy fields instead of the frontend's OpsLog payload and that the modal spacing/overflow needed adjustment. Updated backend validation and modal styles, then ran targeted schema, filter, and syntax checks.

### Known Limitations

- Authentication and authorization are not implemented.
- `GET /api/logs` returns at most 200 matching records and does not provide pagination.
- Automated integration tests are not configured yet; the checks described above are targeted development checks, not a full test suite.
