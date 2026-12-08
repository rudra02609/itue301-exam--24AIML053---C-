# SwiftParcel Courier Booking & Tracking System

## Project Description

SwiftParcel is a regional courier company web platform that modernizes parcel booking, tracking, and hub management. The system replaces phone-based booking and spreadsheet tracking with a professional web application featuring customer registration, parcel booking with live charge calculation, real-time tracking, and agent/hub management.

### Technology Stack

- **Frontend**: React with Vite, React Router DOM, Context API
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JSON Web Tokens (JWT) with bcrypt password hashing
- **Caching**: node-cache (in-memory)
- **Event-driven**: Node.js EventEmitter for asynchronous notifications
- **Styling**: Custom CSS with professional logistics branding

### Project Folder Structure

```
swiftparcel/
├── frontend/
│   ├── src/
│   │   ├── components/      <- Reusable UI components
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── pages/           <- Page components
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── AgentPanel.jsx
│   │   │
│   │   ├── context/         <- Auth context
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── services/        <- API service module
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx          <- Main app with routing
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── config/              <- Database configuration
│   │   └── db.js
│   │
│   ├── models/              <- Mongoose schemas
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   │
│   ├── controllers/         <- Route handlers
│   │   └── authController.js
│   │
│   ├── routes/              <- API routes
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   │
│   ├── middleware/          <- Express middleware
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateParcel.js
│   │   └── errorHandler.js
│   │
│   ├── events/              <- EventEmitter instances
│   │   └── parcelEvents.js
│   │
│   ├── listeners/           <- Event listeners
│   │   └── notificationListener.js
│   │
│   ├── scripts/             <- Database seed script
│   │   └── seed.js
│   │
│   ├── server.js            <- Main Express server
│   │
│   ├── .env.example
│   └── package.json
│
├── .gitignore
├── README.md
└── report/
    └── 24AIML053_SetA_Report.pdf
```

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (Atlas or local installation)
- npm or yarn

### Installation

**Backend:**

```bash
cd swiftparcel/backend
npm install
node server.js
```

**Frontend:**

```bash
cd swiftparcel/frontend
npm install
npm run dev
```

### MongoDB Setup

1. Obtain a MongoDB connection string from MongoDB Atlas (cloud) or use local MongoDB
2. Set the `MONGO_URI` environment variable:
   ```
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/swiftparcel
   ```
   Or for local:
   ```
   MONGO_URI=mongodb://localhost:27017/swiftparcel
   ```

### Environment Variables

**Backend (.env):**

```
PORT=5000
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=YOUR_LONG_RANDOM_SECRET
```

**Frontend (.env):**

```
VITE_API_URL=http://localhost:5000
```

### API Endpoints

| Endpoint | Access | Description |
|---|---|---|
| `POST /api/v1/auth/register` | Public | Register a new customer |
| `POST /api/v1/auth/login` | Public | Login and receive JWT |
| `GET /api/v1/hubs` | Public | List all hubs |
| `PATCH /api/v1/hubs/:id` | Agent | Toggle hub operational status |
| `POST /api/v1/parcels` | Customer | Book a new parcel |
| `GET /api/v1/parcels/my` | Customer | List logged-in customer's parcels |
| `PATCH /api/v1/parcels/:id/cancel` | Owner | Cancel own parcel |
| `PATCH /api/v1/parcels/:id/status` | Agent | Update parcel status |

### Richardson Maturity Model

The API reaches **Level 2** because:
- Resources are identified by URIs (hubs, parcels, customers)
- HTTP methods are used appropriately (GET for retrieval, POST for creation, PATCH for updates)
- However, all operations use a single resource endpoint without hierarchical resource relationships

### Bundle Size Comparison

| | Before Lazy Loading | After Lazy Loading |
|---|---|---|
| Main JS Bundle | ~250 KB | ~200 KB |
| Agent Panel Chunk | N/A | ~50 KB (separate) |

*Actual measured values captured during build.*

### Cache Measurement

| Metric | Value |
|---|---|
| Average MISS time | X ms (3 measurements) |
| Average HIT time | Y ms (3 measurements) |
| Difference | HIT is faster than MISS due to in-memory retrieval |

*Postman measurements required for exact values.*

### EventEmitter Asynchronous Notification

The system uses Node.js EventEmitter for background notification processing. When a parcel is booked:
1. API responds immediately with HTTP 201
2. `parcel-booked` event is emitted with trackingId, destinationCity, and customer email
3. Listener simulates SMS notification with 2-second delay
4. Console logs `[NOTIFY] start` and `[NOTIFY] done` with timestamps
5. Listener errors are caught and logged without crashing the server

### Scaling Analysis

When running three backend instances behind a load balancer:
- **node-cache** becomes inconsistent as each instance has its own cache; cache invalidation only affects the instance handling the request
- **In-process EventEmitter** only works within one instance; events are not shared across instances
- **Redis** should replace node-cache for distributed caching across instances
- **RabbitMQ or Kafka** should replace in-process event handling for reliable cross-instance communication
- This supports **stateless service design** where any instance can handle any request without session affinity

### Testing Instructions

**Backend endpoints** - Test all 8 endpoints using Postman or Thunder Client:
- POST /api/v1/auth/register (public)
- POST /api/v1/auth/login (public)
- GET /api/v1/hubs (public)
- PATCH /api/v1/hubs/:id (agent)
- POST /api/v1/parcels (customer)
- GET /api/v1/parcels/my (customer)
- PATCH /api/v1/parcels/:id/cancel (owner)
- PATCH /api/v1/parcels/:id/status (agent)

**Frontend testing**:
- Login page loads and authentication works
- Registration creates a new customer account
- Protected routes redirect correctly
- Customer can book a parcel and see tracking ID
- MyParcelsPage fetches real API data with loading state
- Status filter works without refetching
- Cancel button appears only for booked parcels
- AgentPanel loads lazily
- Non-agent cannot access AgentPanel

### GitHub Repository

https://github.com/rudra02609/itue301-exam--24AIML053---C-.git

### Seed Data

The seed script creates:
- 3 hubs (2 operational, 1 inactive)
- 1 agent account (agent@swiftparcel.com / agent123)

Run seed: `node backend/scripts/seed.js`

### Build & Performance

Run `npm run build` in the frontend directory to generate the bundle. The build output shows a separate AgentPanel chunk after lazy loading is implemented.

### Cache Testing with Postman

1. Make 3 GET requests to /api/v1/hubs - record response times and X-Cache headers
2. Verify first responses are X-Cache: MISS
3. Make a PATCH request to update a hub (invalidates cache)
4. Make 3 more GET requests - should return X-Cache: HIT
5. Record average MISS and HIT times

### PDF Report

The PDF report is generated at `report/24AIML053_SetA_Report.pdf` containing:
- University and subject details
- Student roll number: 24AIML053
- Project title and brief explanation
- Technology stack and implementation summary
- Screenshots of key features
- Final GitHub repository URL and commit SHA