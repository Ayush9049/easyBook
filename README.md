# easyBook — Vehicle Service & Bay Booking System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application for scheduling and managing vehicle service appointments across multiple workshop bays without double-bookings.

---

## 1. Project Description

Manual vehicle service scheduling via phone calls or spreadsheets often causes double-booked service bays, unclear slot availability, and missed customer confirmations. **easyBook** solves this by providing:
- A clean service catalog for vehicle owners to browse packages, inspect real-time bay availability, and reserve a time slot.
- A workshop admin console to manage service packages, review new bookings, and confirm appointments with automated email notifications.

---

## 2. Features & Functionality

- **Unified Login & Role-Based Access Control (RBAC)**:
  - Customers and admins sign in through `POST /api/auth/login`, receiving a JWT containing `{ id, role }`.
  - Public registration (`POST /api/auth/register`) creates `customer` accounts; unregistered login attempts prompt `"Please register your account before signing in."`.
  - Role-based UI: customers see **Services** and **My Bookings**; admins see **All Bookings** and **Manage Services**.
- **Vehicle Service Catalog (`/`)**:
  - Browse active services with pricing in INR (`₹`) and formatted durations (`45 min`, `1 hr 30 min`, etc.).
  - Filter by category (`All`, `Maintenance`, `Brakes & Tires`, `Diagnostics`) and search by keyword.
- **4-Bay Slot Booking Workflow (`/book/:serviceId`)**:
  - Interactive dark-themed **DatePicker** calendar (disables past dates).
  - Vertical time-slot list (`09:00`–`17:00`) where each slot supports **4 service bays (`Bay 1`–`Bay 4`)**.
  - Shows open bay count per slot (`X/4 bays open`), allows choosing an available bay, and marks a slot **Booked (4/4 full)** once all 4 bays are occupied.
  - Captures owner details, vehicle model/plate, and optional notes; displays a confirmation modal popup upon submission.
- **Booking Lifecycle & Email Notifications (`/bookings`)**:
  - New bookings start as `pending` (holding the bay so it cannot be double-booked).
  - Admins filter by **Pending**, **Confirmed**, or **Cancelled**, and click **Confirm Booking** (`PATCH /api/bookings/:id/confirm`), which updates status to `confirmed` and sends a confirmation email (via Nodemailer / Gmail SMTP) containing service, date, time slot, bay, duration, and price details.
  - Customers can view and cancel their own bookings (`PATCH /api/bookings/:id/cancel`), immediately freeing the bay.
- **Workshop Service Management (`/manage`, Admin Only)**:
  - Add new vehicle services with duration input in **Minutes or Hours** (`15 min` to `24 hrs`).
  - Pause/Activate service availability or delete services (`POST`, `PATCH`, `DELETE /api/services`).
- **Modern Dark Console UI**:
  - Built with custom dark-theme CSS and interactive components (`SideRays` WebGL background, `TechText` interactive login wordmark, and `BorderGlow` cards).

---

## 3. Technologies Used

- **Frontend**: React 18, Vite, React Router DOM, Axios, Lucide React, CSS3 (WebGL2 & HTML5 Canvas effects)
- **Backend**: Node.js, Express.js, Mongoose, Zod (request validation), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Nodemailer, CORS, `dotenv`
- **Database**: MongoDB Atlas (partial unique index on `{ date, timeSlot, bay }` for active bookings)
- **Testing**: Node.js built-in test runner (`node --test`) + Supertest
- **Deployment**: Vercel (separate `client` SPA and `server` serverless Express projects)

---

## 4. Application Architecture

- **Frontend (`client/src/`)**:
  - `api/` — Shared Axios instance (`apiClient.js` with JWT Bearer token interceptor and base URL normalization) + endpoint modules (`authApi.js`, `serviceApi.js`, `bookingApi.js`).
  - `context/` — `AuthContext.jsx` (session persistence & role helpers) and `DemoContext.jsx`.
  - `hooks/` — `useServices.js` and `useBookings.js` encapsulating data fetching, loading/error states, and mutations.
  - `components/` — Reusable UI (`Navbar`, `ProtectedRoute`, `ServiceCard`, `DatePicker`, `SlotPicker`, `BookingForm`, `BookingList`, `AlertMessage`, `GlowCard`, `BorderGlow`, `SideRays`, `TechText`).
  - `pages/` — `HomePage`, `LoginPage`, `BookPage`, `MyBookingsPage`, `ManageServicesPage`.
- **Backend (`server/src/`)**:
  - `config/db.js` — Cached MongoDB connection helper (supports local dev and Vercel serverless reuse).
  - `models/` — `User.js`, `Service.js`, `Booking.js`.
  - `validators/` — Zod schemas (`authValidator.js`, `serviceValidator.js`, `bookingValidator.js`).
  - `middleware/` — `auth.js` (`protect` & `authorize`), `validate.js`, `notFound.js`, `errorHandler.js`.
  - `controllers/` & `routes/` — Separation of HTTP routing (`/api/auth`, `/api/services`, `/api/bookings`, `/api/health`) and business logic.
  - `utils/` — `ApiError.js`, `asyncHandler.js`, `jwt.js`, `slotUtils.js`, `emailService.js`.
  - `api/index.js` — Vercel serverless entry point wrapping the Express `app`.

---

## 5. Setup & Installation Instructions

### Prerequisites
- Node.js (v18+ recommended; tested on Node v24)
- A MongoDB Atlas cluster (or local MongoDB instance)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Ayush9049/easyBook.git
   cd easyBook
   ```
2. Install backend dependencies:
   ```bash
   cd server
   npm install
   ```
3. Configure backend environment variables by copying `server/.env.example` to `server/.env`:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   CLIENT_URL=http://localhost:5173
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=7d
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_gmail@gmail.com
   SMTP_PASS=your_16_char_app_password
   MAIL_FROM="easyBook Workshop <your_gmail@gmail.com>"
   ```
4. Seed initial vehicle services and sample users (optional):
   ```bash
   npm run seed
   ```
5. Install frontend dependencies:
   ```bash
   cd ../client
   npm install
   ```
   *(Optional)* Create `client/.env` from `client/.env.example` if overriding the Vite proxy:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

---

## 6. Instructions to Run the Application

1. **Start the Backend (`http://localhost:5000`)**:
   ```bash
   cd server
   npm run dev
   ```
2. **Start the Frontend (`http://localhost:5173`)** in a second terminal:
   ```bash
   cd client
   npm run dev
   ```
3. **Run Backend Automated Tests** (`12` unit and route tests):
   ```bash
   cd server
   npm test
   ```
4. **Build Frontend for Production**:
   ```bash
   cd client
   npm run build
   ```

---

## 7. Live Demo & Video Demonstration

- **Live Frontend (Login & App)**: [https://easy-book-l2dk.vercel.app/login](https://easy-book-l2dk.vercel.app/login)
- **Live Backend API**: [https://easy-book-delta.vercel.app](https://easy-book-delta.vercel.app)
- **Demo Video Walkthrough**: [Watch Demo Video on Google Drive](https://drive.google.com/file/d/1Xa_6Vf4dUVI4FAxuVrmhtP_7cVsxPnhj/view?usp=drive_link)

---

## 8. AI Development Experience (Code0)

I used the **Code0 VS Code Extension** throughout development as an interactive assistant for architecture comprehension, code review, bug detection, and debugging edge cases. Rather than accepting suggestions blindly, I independently verified Code0’s findings by inspecting the referenced files, checking MongoDB indexes/schemas, and running automated tests (`node --test` + `supertest`) and live API probes.

### 4 Specific Tasks Where I Used Code0

1. **Understanding Full-Stack Application Architecture**
   - **How Code0 helped**: Analyzed the project layout across `client/src/` and `server/src/`, tracing how React pages (`HomePage`, `BookPage`, `MyBookingsPage`, `ManageServicesPage`) communicate through `api/` and `hooks/` to Express routes, Zod validators, RBAC middleware, and Mongoose models.
   - **What I independently verified**: Read through `apiClient.js`, `bookingRoutes.js`, `bookingController.js`, and `Booking.js` to confirm request/response shapes, JWT header attachment, and how the partial unique index enforces 4-bay slot limits.
   - **Outcome**: Maintained clean separation of concerns across all new features (hours duration support, 4-bay selection, and confirmation emails).

2. **Code Review & Bug Detection in Booking Controller**
   - **Bugs/Edge cases Code0 flagged**:
     - **Null-reference crash risk in `cancelBooking`**: `booking.user.toString() === req.user.id` could throw a `TypeError` (`500`) if `booking.user` is ever `null`/missing.
     - **Missing date-format validation in `getAvailability`**: Accepted arbitrary strings for the `date` query parameter instead of enforcing `YYYY-MM-DD`.
     - **Concurrency & duplicate-key messaging**: Checking `findOne` + `countDocuments` in `createBooking` can race under simultaneous requests, relying on the MongoDB unique index (`E11000`), while `errorHandler.js` still returned an outdated single-slot error message.
     - **Verified healthy patterns**: Confirmed `req.user.id` casting to `ObjectId` in Mongoose, `z.enum(DEFAULT_SLOTS)` validation, `resolveBaseUrl` in `apiClient.js`, and CORS wildcard matching in `app.js`.
   - **What I independently verified**: Inspected `bookingController.js` and `errorHandler.js`, confirmed the missing null check and missing `YYYY-MM-DD` check, and added a Supertest case for invalid availability dates.
   - **Outcome**: Hardened `cancelBooking` (`Boolean(booking.user && booking.user.toString() === req.user.id)` + already-cancelled guard), added `YYYY-MM-DD` validation in `getAvailability`, updated the `E11000` error message for bay conflicts, and passed all `12` tests in `npm test`.

3. **Designing & Auditing RBAC Authentication and Protected Routes**
   - **How Code0 helped**: Assisted in reviewing the unified `POST /api/auth/login` flow, JWT payload structure (`{ id, role }`), and `protect` / `authorize(...roles)` middleware guards on `/api/services` and `/api/bookings`.
   - **What I independently verified**: Tested unauthenticated (`401`), unauthorized role (`403`), and unregistered login (`404 USER_NOT_FOUND`) responses via Supertest (`auth.test.js`) and live HTTP requests.
   - **Outcome**: Ensured customers only view/cancel their own bookings while only admins can manage services or confirm pending bookings.

4. **Debugging Deployment, CORS & Email Integration**
   - **How Code0 helped**: Helped trace production deployment issues on Vercel (preflight `OPTIONS` CORS rejections when `CLIENT_URL` differed across preview URLs, missing `/api` prefix handling in `apiClient.js`, and serverless MongoDB connection reuse).
   - **What I independently verified**: Probed the live Vercel endpoints directly with `Origin` headers to confirm CORS preflight behavior and verified Gmail SMTP transporter authentication (`transporter.verify()`).
   - **Outcome**: Updated `app.js` to support wildcard `CLIENT_URL` patterns and preflight headers, cached `connectDB` in `db.js`, and verified live API responses.

---

## 9. Testing & Known Limitations

- **Verified Workflows**:
  - 12 automated backend unit/route tests (`npm test`) covering JWT payloads, RBAC `authorize` middleware, `401` route protection, login validation, `USER_NOT_FOUND` error handling, slot/bay validation, `GET /api/bookings/availability` date validation, service schema coercion, and confirmation email generation.
  - Production frontend bundle verified via `vite build`.
- **Known Limitations**:
  - Time slots (`09:00`–`17:00`) and bay count (`Bay 1`–`Bay 4`) are configured via constants in `server/src/utils/slotUtils.js` rather than a dynamic workshop-hours settings UI.
  - Service duration is stored for customer visibility and scheduling estimates, while each booking reserves a fixed 1-hour bay slot rather than blocking multiple consecutive slots automatically.
