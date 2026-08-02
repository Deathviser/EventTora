# EventTora Architecture Status

EventTora is currently a compact Express + MongoDB + static SPA project. The code now follows the Version 1 product direction more closely while staying achievable for an internship project.

## Implemented in This Codebase

- JWT authentication with email and password.
- Password hashing with bcrypt.
- Frontend RBAC for guest, user, organizer, and admin experiences.
- Backend role authorization middleware.
- Public event browsing and event details.
- User ticket booking with attendee details.
- One QR ticket per attendee.
- Free booking ticket issuance.
- Mock paid booking and ticket issuance.
- Organizer event management and analytics.
- Organizer QR check-in for owned events.
- Admin user and event oversight.
- Soft event cancellation instead of physical event deletion.
- **NEW: Improved architecture with separation of concerns**

## Version 1 Role Rules

Guest:
- Can browse and view events.
- Cannot book tickets or access dashboards.

User:
- Can register, login, edit profile, book tickets, view bookings, and view QR tickets.
- Cannot create events.

Organizer:
- Can create and manage events.
- Can check in tickets for owned events.
- Cannot access admin dashboard.

Admin:
- Can manage users and view platform/event data.
- Cannot create events through the public event creation route.

## Architecture Improvements Completed

The backend architecture has been restructured to follow best practices with clear separation of concerns:

### New Directory Structure

```text
Backend/
  config/
  constants/
  controllers/
  dto/
  middleware/
  models/
  repositories/
  routes/
  services/
  utils/
  validators/
```

### New Modules Added

**constants/**: Centralized constants for roles, event statuses, booking statuses
- `roles.js` - Role definitions and hierarchies
- `eventStatus.js` - Event status constants and transitions
- `bookingStatus.js` - Payment and check-in status constants

**validators/**: Input validation logic extracted from controllers
- `bookingValidator.js` - Booking validation functions
- `eventValidator.js` - Event validation functions
- `authValidator.js` - Authentication validation functions

**dto/**: Data Transfer Objects for API contracts
- `bookingDto.js` - Booking request/response DTOs
- `eventDto.js` - Event request/response DTOs
- `userDto.js` - User request/response DTOs

**repositories/**: Data access layer abstracting database operations
- `eventRepository.js` - Event database operations
- `bookingRepository.js` - Booking database operations
- `userRepository.js` - User database operations
- `ticketRepository.js` - Ticket database operations
- `paymentRepository.js` - Payment database operations

**services/**: Business logic layer
- `bookingService.js` - Booking business logic
- `paymentService.js` - Payment processing logic
- `eventService.js` - Event management logic
- `authService.js` - Authentication business logic
- `adminService.js` - Admin operations logic
- `ticketService.js` - Ticket generation logic (existing)

### Controllers Updated

All controllers have been refactored to use the new service layer:
- `bookingController.js` - Now uses bookingService
- `paymentController.js` - Now uses paymentService
- `eventController.js` - Now uses eventService
- `authController.js` - Now uses authService
- `adminController.js` - Now uses adminService

### Benefits of New Architecture

1. **Separation of Concerns**: Each layer has a single responsibility
2. **Testability**: Business logic can be tested independently of HTTP layer
3. **Reusability**: Services can be reused across different controllers
4. **Maintainability**: Easier to locate and fix bugs in specific layers
5. **Scalability**: Easy to add new features without modifying existing controllers

## Important Future Modules Not Yet Implemented

These are part of the SaaS direction, but should be implemented as separate modules later:

- Organizations and organization members.
- Organizer verification approval workflow.
- Capacity upgrade request workflow.
- Wallet points and wallet transactions.
- Refund policy workflow.
- Notifications.
- Platform commission ledger.

## Database Direction

Current core collections:
- users
- events
- bookings
- tickets
- payments

Future normalized collections:
- operations
- organization_members
- organizer_verifications
- wallets
- wallet_transactions
- refunds
- capacity_upgrade_requests
- notifications

Do not add these as empty placeholders. Add each one only when the workflow is implemented end to end.
