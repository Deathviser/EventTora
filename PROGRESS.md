# EventTora Progress & Roadmap

This file tracks the current state of EventTora's implementation across Frontend, Backend, and Database components. It details what has been successfully implemented (Work Done) and what remains to be addressed (Work Pending / Roadmap).

---

## 🏛️ System Overview & Architecture

EventTora is a full-stack Event Management System featuring:
- Role-Based Access Control (RBAC) supporting **Guest**, **User**, **Organizer**, and **Admin** roles.
- Dynamic ticket booking with multi-attendee support and live inventory management.
- Base64 QR-code generation for secure check-in validation.
- Centralized analytics dashboards with CSV exporting capabilities.
- Modern visual aesthetics, modular layers (DTOs, Repositories, Services), and dynamic theme switching (Dark/Light).

---

## 🗄️ 1. Database Component

The database layer utilizes **MongoDB** via the **Mongoose ODM**. It handles relational-like integrity through ObjectIDs and provides custom pre-save hooks, virtual properties, and indexed queries.

### ✅ Work Done (Completed)

- [x] **Schema & Model Definitions** (`Backend/models/`):
  - [x] **User Model** (`User.js`): User accounts containing roles, email, active status, and hashed password. Uses bcrypt for password hashing and normalization hooks.
  - [x] **Event Model** (`Event.js`): Event definitions containing title, category, end/start dates, status, venue, and ticket types. Uses virtual properties for computing aggregate statistics (`totalCapacity`, `totalSold`, `totalRemaining`).
  - [x] **Booking Model** (`Booking.js`): Core booking document handling single-transaction reservations (max 10 tickets). Tracks booking references, payment status, and includes nested attendee records (name, age, phone, gender, email).
  - [x] **Ticket Model** (`Ticket.js`): Individual attendee tickets generated upon booking completion. Stores base64-encoded QR-codes and check-in statuses (`checked_in`, `not_checked_in`).
  - [x] **Payment Model** (`Payment.js`): Transaction ledger tracking payment status, transaction ids, method, and booking references.
- [x] **Indexing & Search**:
  - [x] Text indexing on Event model for quick search over `title`, `description`, and `venue`.
  - [x] Compound indexing on category, status, and dates.
  - [x] Single-field indexing on lookup keys: `userId`, `eventId`, `bookingId`, `qrData`.
- [x] **Seeding & Mock Data**:
  - [x] Seed script (`database/seed/seed.js`) that wipes and repopulates the DB with clean demo user credentials, published and past events, completed bookings, payments, and generated tickets.
  - [x] Static sample data file (`database/sample_data.txt`) referencing data shapes and fields.

### 📋 Work Pending (To Be Done)

- [ ] **SaaS / Platform Expansion Schema**:
  - [ ] `organizations` & `organization_members` schemas to allow multi-tenant organizer accounts.
  - [ ] `organizer_verifications` schema to manage validation and compliance states.
  - [ ] `wallets` & `wallet_transactions` schemas to support loyalty/wallet points.
  - [ ] `refunds` schema to support payment retraction states.
  - [ ] `capacity_upgrade_requests` schema for organizers to purchase higher event participant limits.
  - [ ] `notifications` schema to cache transactional notification history.
- [ ] **Operational & Infrastructure DB Setup**:
  - [ ] Setup backup and restore scripts for MongoDB Community Server/Atlas deployment.
  - [ ] Setup cluster-wide sharding or replica sets configurations for production scaling.
  - [ ] Configure database clean-up rules for expired failed bookings to save disk storage.

---

## ⚙️ 2. Backend Component

The backend utilizes an **Express** web server structured on a modular layered architecture (Separation of Concerns) to separate routes, business logic, data persistence, payload validation, and transfer formatting.

```text
Backend/
  ├── config/        # DB and third-party setups
  ├── constants/     # Enums and roles
  ├── controllers/   # Request orchestration
  ├── dto/           # Data Transfer Objects
  ├── middleware/    # Auth and route guards
  ├── models/        # Mongoose schemas
  ├── repositories/  # Database access layer
  ├── routes/        # API endpoints
  ├── services/      # Business logic and rules
  ├── utils/         # Helper functions (CSV, QR, etc.)
  └── validators/    # Payload validation logic
```

### ✅ Work Done (Completed)

- [x] **Core Server Setup** (`server.js`):
  - [x] Security policies configured via `helmet` and custom `ContentSecurityPolicy`.
  - [x] Rate limiting (`express-rate-limit`) to prevent API abuse.
  - [x] Gzip compression (`compression`) and CORS integration.
  - [x] Static directory routing to serve the Frontend pages cleanly under short URLs.
- [x] **Middlewares**:
  - [x] `auth.js`: JWT token validation, bearer extraction, and user lookup.
  - [x] `roleGuard.js`: Route authorization middleware verifying role access.
- [x] **Architecture Layers**:
  - [x] **Constants**: Centralized lists for system status (event statuses, booking statuses, user roles).
  - [x] **Validators**: Logic checks for inputs (`authValidator.js`, `eventValidator.js`, `bookingValidator.js`).
  - [x] **DTOs**: Filtered response templates (`userDto.js`, `eventDto.js`, `bookingDto.js`) to hide sensitive properties.
  - [x] **Repositories**: Clean interface for MongoDB operations (`userRepository.js`, `eventRepository.js`, `bookingRepository.js`, `ticketRepository.js`, `paymentRepository.js`).
  - [x] **Services**: Business rules, including user creation, event modifications, transaction handling, ticket issuance, and admin statistics.
- [x] **API Route Handlers**:
  - [x] **Auth Routes** (`/api/auth`): Registration, login, profile view, profile edit, change password.
  - [x] **Event Routes** (`/api/events`): Public event list, category filtering, search, CRUD for organizers, soft cancellation status toggles.
  - [x] **Booking Routes** (`/api/bookings`): Reservation of tickets, listing own history, detailed view.
  - [x] **Payment Routes** (/api/payments): Processing mock checkouts, confirming payments, and issuing tickets.
  - [x] **Checkin Routes** (`/api/checkin`): Checking in tickets with QR string validations, and retrieving check-in statuses.
  - [x] **Analytics Routes** (`/api/analytics`): Revenue, ticket sale statistics, live attendee check-in ratios, CSV manifest downloads, and admin platform metrics.
  - [x] **Admin Routes** (`/api/admin`): Access to all platform events, toggling user statuses (suspend/activate), role changes, and user deletions.
- [x] **Background Jobs**:
  - [x] Expired booking cleaner running every 1 minute to release ticket allocations on unpaid reservations that exceed the 15-minute window.

### 📋 Work Pending (To Be Done)

- [ ] **Third-Party Service Integrations**:
  - [ ] **Payment Gateway**: Replace the mock payment engine with real API setups (e.g., Stripe, Razorpay).
  - [ ] **Email System**: Integrate SendGrid or AWS SES to send transactional emails containing ticket summaries and printable PDFs.
- [ ] **PDF Generator Service**:
  - [ ] Add a service to compile ticket and transaction invoices into a standard PDF structure.
- [ ] **Real Check-In Encryption**:
  - [ ] Implement signature validation (e.g., HMAC-SHA256) in QR code data to prevent QR forging.
- [ ] **Real-time Synchronization**:
  - [ ] Add WebSockets (Socket.io) or Server-Sent Events (SSE) to update the check-in counters live for organizers during large events.
- [ ] **Testing Suite**:
  - [ ] Write unit tests for services using Jest and mock repositories.
  - [ ] Write API integration tests using Supertest.

---

## 🎨 3. Frontend Component

The frontend is implemented as a light, responsive Single-Page Application (SPA) driven by Vanilla CSS and JavaScript. It connects dynamically to the Express API backend, uses local storage to store authentication state, and implements visual theme switching.

### ✅ Work Done (Completed)

- [x] **UI Page templates** (`Frontend/public/`):
  - [x] `index.html`: Landing and marketing introduction.
  - [x] `login.html` & `register.html`: Login and registration views.
  - [x] `events.html`: Searchable and filterable grid of events.
  - [x] `event_detail.html`: Informational view containing ticket purchase interfaces and attendee detail forms.
  - [x] `checkout.html`: Multi-method simulation checkout page (Card, UPI, Wallet, Free ticket bypass).
  - [x] `dashboard.html`: Attendee area displaying user bookings, check-in status, and individual ticket QR codes.
  - [x] `organizer.html`: Dashboard showing organization events, quick navigation, and ticket status summaries.
  - [x] `create_event.html`: Interface for creating events, adding ticket tiers, capacities, and pricing.
  - [x] `checkin.html`: Form to scan or enter QR codes to process attendee entries.
  - [x] `analytics.html`: Interactive numbers, revenue metrics, category summaries, and attendee CSV download buttons.
  - [x] `admin.html`: Oversight console containing user lists, role modifiers, account suspension switches, and full-event tracking.
- [x] **Design & Theme System** (`Frontend/public/css/`):
  - [x] CSS Custom Properties (variables) defining design tokens for spacing, typography, gradients, borders, and animations.
  - [x] Multi-theme setup (Light/Dark themes) synced using persistent state (`localStorage`).
  - [x] Built-in component CSS for grids, cards, buttons, badges, forms, and custom modals.
- [x] **Client JavaScript Framework** (`Frontend/public/js/`):
  - [x] `api.js`: Central wrapper for fetch requests, automatically adding JWT Bearer headers, managing session expirations, and defining `Toast` alerts and customizable confirmation `Modal` modules.
  - [x] `app.js`: Shared execution layer handling theme triggers, responsive navigation layouts, current user role calculations, and authorization route guards.

### 📋 Work Pending (To Be Done)

- [ ] **Modern Framework Migration**:
  - [ ] Migrate raw HTML/JS templates to a single React/Vite codebase to simplify state management, client routing, and component reuse.
- [ ] **Interactive QR Camera Scanner**:
  - [ ] Integrate a scanner library (like `html5-qrcode` or `jsQR`) on `checkin.html` to capture checks directly from the mobile/desktop webcams.
- [ ] **Advanced Visualization Charts**:
  - [ ] Implement Chart.js or Recharts inside `analytics.html` to render visual graphical reports (sales velocity, ticket breakdowns) instead of raw status grids.
- [ ] **Security & Form Improvements**:
  - [ ] Add password complexity indicators on `register.html`.
  - [ ] Add field validations on the event creation form to block endDates occurring before startDates.
  - [ ] Add crop tools for uploaded event flyer images.
- [ ] **Ticket Accessibility**:
  - [ ] Implement a "Print Tickets" button to render clean CSS stylesheets for physical printer pages.
