# 🚀 Niklo Platform — Comprehensive In-Depth Architecture & Complete API Specification Report

> **Document Type:** Production Architecture, System Design & Master API Reference  
> **Platform Version:** Niklo Cloud v1.0.0 (Enterprise Multi-Modal Travel & Logistics Ecosystem)  
> **Environment Baseline:** Node.js 20+ LTS, NestJS 11, TypeORM, PostgreSQL 15, Redis 7, RazorpayX, Socket.io, Docker Compose, Nginx Gateway  
> **Target Audience:** Engineering Leads, Backend Architects, Mobile Engineers (Flutter/React Native), Frontend Engineers, DevOps & Infrastructure Leads  
> **Date:** October 2026  

---

## 📑 Table of Contents

1. [Executive Summary & Architectural Paradigm](#1-executive-summary--architectural-paradigm)
2. [Global System Topology & Gateway Routing](#2-global-system-topology--gateway-routing)
3. [Global Cross-Cutting Concerns](#3-global-cross-cutting-concerns)
   - 3.1 Authentication, JWT Claims & RBAC Matrix
   - 3.2 Idempotency, Concurrency Control & Distributed Locking
   - 3.3 Financial Calculations, TDS/GST & RazorpayX Payouts
   - 3.4 S2S (Service-to-Service) Security & Internal Webhooks
4. [In-Depth Microservice Architecture & Master API Catalog](#4-in-depth-microservice-architecture--master-api-catalog)
   - 4.1 **Auth Service** (Port `3001` | Prefix `/api/v1/auth`)
   - 4.2 **User Service** (Port `3002` | Prefix `/api/v1/user`, `/api/v1/users`)
   - 4.3 **Bus Service** (Port `3003` | Prefix `/api/v1/bus`)
   - 4.4 **Hotel Service** (Port `3004` | Prefix `/api/v1/hotels`, `/api/v1/location`, `/api/v1/bookings/hotel`)
   - 4.5 **Ride & Cab Service** (Port `3005` | Prefix `/api/v1/ride`, `/socket.io/`)
   - 4.6 **Driver Service** (Port `3011` | Prefix `/api/v1/driver`)
   - 4.7 **Tour Package Service** (Port `3012` | Prefix `/api/v1/packages`, `/api/v1/package-partner`)
   - 4.8 **Adventure Sports & Activities Service** (Port `3013` | Prefix `/api/v1/adventures`, `/api/v1/adventure`)
   - 4.9 **Booking & Order Fulfillment Service** (Port `3014` | Prefix `/api/v1/bookings`)
   - 4.10 **AI Multi-Modal Journey Planner Service** (Port `3015` | Prefix `/api/v1/ai-planner`)
   - 4.11 **Payment & Wallet Service** (Port `3007` | Prefix `/api/v1/payment`)
   - 4.12 **Notification & Communications Service** (Port `3009` | Prefix `/api/v1/notify`, `/api/v1/notifications`)
   - 4.13 **Admin BFF & Control Plane Service** (Port `3008` | Prefix `/api/v1/admin`)
   - 4.14 **Admin Next.js Frontend Dashboard** (Port `3000`)
5. [Database Architecture & Data Models Reference](#5-database-architecture--data-models-reference)
6. [Real-Time WebSocket Protocol & State Machines](#6-real-time-websocket-protocol--state-machines)
7. [Deployment, Infrastructure & Operations Guide](#7-deployment-infrastructure--operations-guide)

---

## 1. Executive Summary & Architectural Paradigm

**Niklo** is an enterprise-grade multi-modal mobility and experiential travel platform designed for seamless travel across urban and intercity ecosystems. Niklo aggregates five fundamental travel verticals into a single unified customer booking session:

1. **Intra-city Ride Hailing**: On-demand cabs, bike taxis, auto-rickshaws, and rentals with real-time driver dispatching, GPS telemetry, and OTP trip handshakes.
2. **Intercity Bus Transit**: Scheduled seat reservation across fleets with interactive deck layouts, dynamic pricing, and station stops.
3. **Hotel & Homestay Booking**: Standard and hourly flexible stays, room category inventory, and amenities with automated partner operations.
4. **Holiday Packages**: Multi-day guided group and private tour packages with itinerary milestones, hotel stays, and transport coordination.
5. **Adventure Sports & Activities**: Extreme sports (scuba, rafting, trekking, paragliding) with time-slot capacity reservation, safety waivers, and instructor assignments.
6. **AI Multi-Modal Travel Planner**: Algorithmic itinerary engine connecting transit modes (cab $\rightarrow$ bus $\rightarrow$ hotel $\rightarrow$ adventure) in a single journey graph with smart transfer cushions.

The backend is built as an asynchronous, event-assisted microservices architecture powered by **NestJS 11** and **TypeScript**, partitioned across bounded contexts, backed by **PostgreSQL** for ACID-compliant persistence and **Redis** for distributed locking, caching, and WebSocket pub/sub.

---

## 2. Global System Topology & Gateway Routing

All incoming traffic enters through an **Nginx Reverse Proxy / API Gateway** (Port `80`), exposed to external clients via SSL/TLS termination. 

```
                              [ Client Traffic ]
               (Mobile Apps, Web Portal, Admin Dashboard, Webhooks)
                                      │
                                      ▼
                      ┌───────────────────────────────┐
                      │    Nginx Reverse Proxy /      │
                      │     Gateway (Port 80)         │
                      └───────┬──────────────┬────────┘
                              │              │
      ┌───────────────────────┼──────────────┼────────────────────────┐
      │                       │              │                        │
      ▼                       ▼              ▼                        ▼
┌──────────────┐      ┌──────────────┐┌──────────────┐      ┌──────────────────┐
│ auth-service │      │ user-service ││ bus-service  │      │  hotel-service   │
│  (Port 3001) │      │ (Port 3002)  ││ (Port 3003)  │      │   (Port 3004)    │
└──────────────┘      └──────────────┘└──────────────┘      └──────────────────┘
      │                       │              │                        │
      ▼                       ▼              ▼                        ▼
┌──────────────┐      ┌──────────────┐┌──────────────┐      ┌──────────────────┐
│ ride-service │      │driver-service││package-serv. │      │adventure-service │
│  (Port 3005) │      │ (Port 3011)  ││ (Port 3012)  │      │   (Port 3013)    │
└──────────────┘      └──────────────┘└──────────────┘      └──────────────────┘
      │                       │              │                        │
      ▼                       ▼              ▼                        ▼
┌──────────────┐      ┌──────────────┐┌──────────────┐      ┌──────────────────┐
│booking-serv. │      │ai-planner-sv.││payment-serv. │      │notification-serv.│
│ (Port 3014)  │      │ (Port 3015)  ││ (Port 3007)  │      │   (Port 3009)    │
└──────────────┘      └──────────────┘└──────────────┘      └──────────────────┘
                                      │
                                      ▼
                              ┌──────────────┐
                              │admin-service │
                              │ (Port 3008)  │
                              └──────────────┘
```

### Gateway Path Routing Table

| Gateway Prefix / Route | Upstream Service | Port | Protocols Supported |
|---|---|:---:|:---:|
| `/api/v1/auth` | `auth-service` | `3001` | HTTP/1.1 REST |
| `/api/v1/user`, `/api/v1/users` | `user-service` | `3002` | HTTP/1.1 REST |
| `/api/v1/bus` | `bus-service` | `3003` | HTTP/1.1 REST |
| `/api/v1/hotels`, `/api/v1/location`, `/api/v1/bookings/hotel` | `hotel-service` | `3004` | HTTP/1.1 REST |
| `/api/v1/ride`, `/socket.io/`, `/driver`, `/passenger` | `ride-service` | `3005` | HTTP/1.1 REST + WebSockets (WSS) |
| `/api/v1/driver` | `driver-service` | `3011` | HTTP/1.1 REST |
| `/api/v1/packages`, `/api/v1/package-partner` | `package-service` | `3012` | HTTP/1.1 REST |
| `/api/v1/adventures`, `/api/v1/adventure` | `adventure-service` | `3013` | HTTP/1.1 REST |
| `/api/v1/bookings` | `booking-service` | `3014` | HTTP/1.1 REST |
| `/api/v1/ai-planner` | `ai-planner-service` | `3015` | HTTP/1.1 REST |
| `/api/v1/payment` | `payment-service` | `3007` | HTTP/1.1 REST |
| `/api/v1/notify`, `/api/v1/notifications` | `notification-service` | `3009` | HTTP/1.1 REST |
| `/api/v1/admin` | `admin-service` | `3008` | HTTP/1.1 REST |
| `/` (Admin Dashboard UI) | `admin-frontend` | `3000` | HTTP/1.1 HTML/Next.js |

---

## 3. Global Cross-Cutting Concerns

### 3.1 Authentication, JWT Claims & RBAC Matrix

Authentication uses asymmetric/symmetric signed **JSON Web Tokens (JWT)** issued by `auth-service`.
- **Access Token Lifetime**: 15 minutes (`JWT_EXPIRES_IN=15m`)
- **Refresh Token Lifetime**: 7 days (`JWT_REFRESH_EXPIRES_IN=7d`) stored hashed in Redis.
- **Token Claims Payload**:
  ```json
  {
    "sub": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "phone": "+919876543210",
    "role": "PASSENGER",
    "iat": 1718000000,
    "exp": 1718000900
  }
  ```

#### Role Hierarchy:
- `ADMIN` / `SUPER_ADMIN`: Unlimited platform governance across all services.
- `PASSENGER` / `USER`: Standard consumer capable of searching, booking, rating, and wallet operations.
- `DRIVER`: Cab operator with dispatching telemetry, vehicle KYC, ride actions, and payout access.
- `OPERATOR` / `BUS_OPERATOR`: Bus fleet manager managing routes, buses, and schedules.
- `HOTEL_PARTNER`: Hotelier managing rooms, inventories, check-ins, and earnings.
- `PACKAGE_PARTNER`: Tour operator managing itineraries, pricing, and guest lists.
- `ADVENTURE_PARTNER`: Adventure sport host managing slot capacities, waivers, and instructors.

### 3.2 Idempotency, Concurrency Control & Distributed Locking

- **Seat Selection in Bus Service**: Redis key locks `lock:seat:<scheduleId>:<seatNumber>` with a 600-second TTL prevents double booking while a user completes payment.
- **Adventure Slot Reservation**: Atomic SQL queries decrement slot capacity using `booked_count = booked_count + :pCount` with pessimistic locking.
- **Ride Dispatch Locking**: `lock:ride:dispatch:<rideId>` ensures only a single driver can claim an active dispatch beacon.

### 3.3 Financial Calculations, Platform Commissions & RazorpayX Payouts

All financial transactions strictly calculate taxes and platform margins across partner disbursements:
- **Bus Transit**: 10% platform fee, 5% GST on AC services.
- **Rides**: 15% platform commission deducted automatically on `COMPLETED` ride status; net balance instantly reflected in `DriverEarnings`.
- **Hotels**: 10% commission, 12% or 18% GST (based on room slab $\ge$ ₹7,500).
- **Tour Packages**: 10% commission, ₹500 minimum payout threshold.
- **Adventures**: 10% commission, 1.1% TDS/GST; automated weekly Monday settlement (`@Cron('0 2 * * 1')`) with ₹1,000 threshold via RazorpayX.

### 3.4 S2S (Service-to-Service) Security

Internal inter-microservice communication (e.g., `booking-service` notifying `adventure-service` or `bus-service` of completed payments) is authenticated via the HTTP Header:
`x-internal-secret: ${INTERNAL_API_SECRET:-super-secret-internal-key}`. Unauthenticated requests receive `401 Unauthorized`.

---

## 4. In-Depth Microservice Architecture & Master API Catalog

---

### 4.1 Auth Service (`auth-service`)
- **Port:** `3001`
- **Internal Database:** `niklo_auth`
- **Responsibilities:** Phone OTP generation/verification, Google/Apple social OAuth, JWT token refresh, blacklist revocation.

#### API Endpoints:
| Method | Endpoint | Auth | Description | Payload / Query | Response |
|---|---|:---:|---|---|---|
| `POST` | `/api/v1/auth/otp/send` | None | Dispatches 6-digit SMS OTP via MSG91 / Twilio. | `{"phone": "+919876543210"}` | `{ "success": true, "message": "OTP sent" }` |
| `POST` | `/api/v1/auth/otp/verify` | None | Verifies OTP code; provisions user record if new. | `{"phone": "+91...", "otp": "123456", "role": "USER"}` | `{ "token": "...", "refreshToken": "...", "user": {...} }` |
| `POST` | `/api/v1/auth/token/refresh` | None | Issues a new short-lived JWT using a valid refresh token. | `{"refreshToken": "..."}` | `{ "token": "...", "refreshToken": "..." }` |
| `POST` | `/api/v1/auth/social` | None | Verifies Firebase / Google OAuth idToken. | `{"provider": "google", "idToken": "...", "role": "USER"}` | `{ "token": "...", "user": {...} }` |
| `POST` | `/api/v1/auth/logout` | JWT | Revokes active refresh token and cleans up Redis session. | `{"fcmToken": "..."}` | `{ "success": true, "message": "Logged out" }` |

---

### 4.2 User Service (`user-service`)
- **Port:** `3002`
- **Internal Database:** `niklo_user`
- **Responsibilities:** User profiles, avatar uploads, emergency contacts (SOS), address book, wishlist, referral program.

#### API Endpoints:
| Method | Endpoint | Auth | Description | Payload / Query |
|---|---|:---:|---|---|
| `GET` | `/api/v1/user/profile` | JWT | Fetches current user profile and KYC status. | None |
| `PUT` | `/api/v1/user/profile` | JWT | Updates user name, email, DOB, gender. | `{"name": "...", "email": "..."}` |
| `POST` | `/api/v1/user/avatar` | JWT | Uploads profile picture (Multipart Form). | Form file `avatar` |
| `GET` | `/api/v1/user/emergency-contacts`| JWT | Lists emergency contacts for SOS dispatch. | None |
| `POST` | `/api/v1/user/emergency-contacts`| JWT | Adds a verified emergency contact. | `{"name": "...", "phone": "+91...", "relation": "Parent"}` |
| `DELETE`| `/api/v1/user/emergency-contacts/:id`| JWT | Deletes an emergency contact. | Param `id` |
| `GET` | `/api/v1/user/wishlist` | JWT | Retrieves user bookmarked hotels and adventures. | None |
| `POST` | `/api/v1/user/wishlist` | JWT | Adds item to wishlist. | `{"itemId": "uuid", "itemType": "HOTEL"}` |
| `DELETE`| `/api/v1/user/wishlist/:id` | JWT | Removes item from wishlist. | Param `id` |
| `GET` | `/api/v1/user/referrals` | JWT | Fetches referral code, invite count, and bonus earned. | None |

---

### 4.3 Bus Transit Service (`bus-service`)
- **Port:** `3003`
- **Internal Database:** `niklo_bus`
- **Responsibilities:** Fleet tracking, bus operators, routes, schedules, seat deck maps, seat holding/locking.

#### API Endpoints:
| Method | Endpoint | Auth | Description | Payload / Query |
|---|---|:---:|---|---|
| `GET` | `/api/v1/bus/search` | None | Searches scheduled buses between cities on a given date. | Query: `from`, `to`, `date`, `seats` |
| `GET` | `/api/v1/bus/schedules/:id` | None | Retrieves schedule details, amenities, boarding points. | Param `id` |
| `GET` | `/api/v1/bus/schedules/:id/seats` | None | Interactive 2D seat map with real-time seat lock state. | Param `id` |
| `POST` | `/api/v1/bus/seats/hold` | JWT | Temporarily locks selected seats in Redis for 10 minutes. | `{"schedule_id": "uuid", "seat_numbers": ["L1", "L2"]}` |
| `POST` | `/api/v1/bus/seats/release` | JWT | Releases held seats before checkout expiration. | `{"schedule_id": "uuid", "seat_numbers": ["L1"]}` |
| `POST` | `/api/v1/bus/internal/release-seats`| Secret | Internal webhook: releases reserved seats on cancellation. | `{"schedule_id": "uuid", "seat_numbers": ["L1"]}` |
| `POST` | `/api/v1/bus/internal/sync-booking` | Secret | Internal webhook: records confirmed booking in fleet registry. | `{"booking_id": "...", "seats": [...]}` |
| `GET` | `/api/v1/bus/popular-routes` | None | Returns top curated routes with lowest starting fare. | None |
| `GET` | `/api/v1/bus/locations` | None | Autocomplete query for bus terminals, stops, and cities. | Query: `query=Goa` |

#### Operator Portal Endpoints:
| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `POST` | `/api/v1/bus/operators/register` | JWT | Operator onboarding with trade license & GSTIN. |
| `GET` | `/api/v1/bus/operators/me` | JWT | Returns operator fleet profile and active buses. |
| `POST` | `/api/v1/bus/buses` | Operator | Registers a new bus with registration number and seat deck layout. |
| `POST` | `/api/v1/bus/routes` | Operator | Creates an intercity route with stages and distance. |
| `POST` | `/api/v1/bus/schedules` | Operator | Publishes single or recurring schedules with operating weekday filters. |

---

### 4.4 Hotel & Homestay Service (`hotel-service`)
- **Port:** `3004`
- **Internal Database:** `niklo_hotel`
- **Responsibilities:** Hotel discovery, standard & hourly stay booking, room categories, amenity filters, partner management.

#### API Endpoints:
| Method | Endpoint | Auth | Description | Payload / Query |
|---|---|:---:|---|---|
| `GET` | `/api/v1/hotels` | None | Searches hotels by city, geolocation radius, price, rating. | Query: `city`, `checkIn`, `checkOut`, `guests`, `isHourly` |
| `GET` | `/api/v1/hotels/:id` | None | Hotel profile with photo gallery, amenities, policies. | Param `id` |
| `GET` | `/api/v1/hotels/:id/rooms` | None | Room categories, rates per night/hour, remaining inventory. | Param `id`, Query: `checkIn`, `checkOut` |
| `GET` | `/api/v1/hotels/:id/reviews` | None | Verified guest reviews and category ratings. | Param `id` |
| `POST` | `/api/v1/hotels/:id/reviews` | JWT | Submits review after verified checkout. | `{"rating": 5, "comment": "..."}` |
| `GET` | `/api/v1/location/cities` | None | Lists top tourist destinations and stay clusters. | None |

#### Hotel Partner Management Endpoints:
| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `POST` | `/api/v1/hotels/partner/onboard` | JWT | Hotelier registers property with PAN, GST, and trade certificate. |
| `GET` | `/api/v1/hotels/partner/my-properties` | Partner | Lists all hotels owned by authenticated partner. |
| `POST` | `/api/v1/hotels/:id/rooms` | Partner | Creates room tier (`DELUXE`, `SUITE`, `HOURLY`). |
| `PUT` | `/api/v1/hotels/:id/rooms/:roomId` | Partner | Updates room rates, inventory count, and max guests. |
| `POST` | `/api/v1/hotels/partner/block-dates` | Partner | Closes room inventory for private maintenance. |
| `GET` | `/api/v1/hotels/partner/bookings` | Partner | Lists upcoming, checked-in, and completed guest reservations. |
| `POST` | `/api/v1/hotels/partner/bookings/:id/checkin`| Partner | Marks guest as checked in. |
| `POST` | `/api/v1/hotels/partner/reviews/:id/reply` | Partner | Publishes official property response to guest feedback. |

---

### 4.5 Ride & Cab Service (`ride-service`)
- **Port:** `3005`
- **Internal Database:** `niklo_ride`
- **Responsibilities:** Real-time cab booking, fare estimation, dispatch orchestration, live WebSockets, SOS safety alerts.

#### API Endpoints:
| Method | Endpoint | Auth | Description | Payload / Query |
|---|---|:---:|---|---|
| `POST` | `/api/v1/ride/estimate` | None | Calculates distance, ETA, and fare tiers (`SEDAN`, `SUV`, `AUTO`, `BIKE`). | `{"pickup": [lat, lng], "drop": [lat, lng]}` |
| `POST` | `/api/v1/ride/create` | JWT | Initiates ride request and triggers driver dispatch beacon. | `{"pickup": {...}, "drop": {...}, "vehicleType": "SEDAN"}` |
| `GET` | `/api/v1/ride/:id` | JWT | Fetches ride status, driver location, OTP, and fare breakdown. | Param `id` |
| `POST` | `/api/v1/ride/:id/cancel` | JWT | Cancels active ride request with cancellation fee evaluation. | `{"reason": "Driver delayed"}` |
| `POST` | `/api/v1/ride/:id/sos` | JWT | Triggers emergency SOS alert; notifies police & contacts. | `{"lat": 15.49, "lng": 73.82}` |

---

### 4.6 Driver Service (`driver-service`)
- **Port:** `3011`
- **Internal Database:** `niklo_driver`
- **Responsibilities:** Driver onboarding, DL/RC/Aadhaar verification, real-time duty status, earnings, RazorpayX payouts.

#### API Endpoints:
| Method | Endpoint | Auth | Description | Payload / Query |
|---|---|:---:|---|---|
| `POST` | `/api/v1/driver/register` | JWT | Driver onboarding with dual-ID provisioning. | `{"licenseNumber": "...", "vehicleModel": "..."}` |
| `GET` | `/api/v1/driver/profile` | Driver | Retrieves driver verified credentials and ratings. | None |
| `PUT` | `/api/v1/driver/profile` | Driver | Updates phone, vehicle specs, and profile photo. | `{"vehiclePlate": "..."}` |
| `POST` | `/api/v1/driver/duty-status` | Driver | Toggles online/offline availability for dispatching. | `{"isOnline": true}` |
| `POST` | `/api/v1/driver/location` | Driver | Updates real-time GPS coordinate telemetry into Redis geospatial index. | `{"latitude": 15.498, "longitude": 73.827}` |
| `GET` | `/api/v1/driver/earnings` | Driver | Daily/weekly revenue analytics, commission cuts, net payout. | None |
| `POST` | `/api/v1/driver/payout` | Driver | Initiates instant balance withdrawal to linked bank account. | `{"amount": 1500}` |

---

### 4.7 Tour Package Service (`package-service`)
- **Port:** `3012`
- **Internal Database:** `niklo_package`
- **Responsibilities:** Curated holiday packages, multi-day itineraries, group tours, partner onboarding, and commission tracking.

#### Public API Endpoints:
| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `GET` | `/api/v1/packages` | None | Browses packages by destination, duration, budget, and category. |
| `GET` | `/api/v1/packages/featured` | None | Returns highlighted seasonal holiday itineraries. |
| `GET` | `/api/v1/packages/:id` | None | Full package itinerary, inclusions, exclusions, and departure batches. |
| `POST` | `/api/v1/packages/internal/sync-booking` | Secret | Internal webhook: creates `package_bookings` row on payment. |

#### Tour Partner Endpoints (`/api/v1/package-partner`):
| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `GET` | `/setup/meta`, `/setup/progress` | Partner | Onboarding status, document requirements, and business details. |
| `POST` | `/setup/submit` | Partner | Submits agency license, GST certificate, and ID proof for verification. |
| `GET` | `/packages` | Partner | Lists agency packages, active batches, and seat reservations. |
| `POST` | `/packages` | Partner | Creates multi-day package itinerary with day-wise milestones. |
| `GET` | `/bookings` | Partner | View confirmed guest lists, contact phone numbers, and payment status. |
| `GET` | `/earnings/analytics` | Partner | Gross sales, platform commissions, net earnings, and settlement history. |
| `POST` | `/earnings/withdraw` | Partner | Request payout withdrawal (enforces ₹500 minimum balance). |

---

### 4.8 Adventure Sports & Activities Service (`adventure-service`)
- **Port:** `3013`
- **Internal Database:** `niklo_adventure`
- **Responsibilities:** Extreme sports discovery, safety waivers, time slot capacity management, instructor assignments, partner wallets.

#### Public Endpoints:
| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `GET` | `/api/v1/adventures` | None | Searches activities by category (Water Sports, Paragliding, Trekking). |
| `GET` | `/api/v1/adventures/categories` | None | Lists available adventure sport genres with media. |
| `GET` | `/api/v1/adventures/:id` | None | Activity specifications, safety guidelines, what to bring, location. |
| `POST` | `/api/v1/adventures/:id/availability` | None | Returns open time slots and available capacity for a target date. |
| `POST` | `/api/v1/adventures/:id/reviews` | JWT | Posts participant rating and safety score. |
| `POST` | `/api/v1/adventures/internal/confirm-booking`| Secret | **ARC-ADV-001**: Creates partner booking from customer payment. |

#### Adventure Partner Endpoints (`/api/v1/adventure`):
| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `POST` | `/setup/send-otp`, `/setup/verify-otp` | Partner | **STP-BE-001**: Partner phone/email KYC verification with Redis TTL. |
| `POST` | `/activities` | Partner | Registers adventure activity with safety gear details and difficulty. |
| `GET` | `/availability/slots` | Partner | Manages daily time slots, max capacities, and closures. |
| `GET` | `/bookings` | Partner | Lists reservations with participant breakdown and status. |
| `POST` | `/bookings/:id/check-in` | Partner | **BKG-BE-001**: Strict status check-in (prevents cancelled bookings). |
| `POST` | `/bookings/:id/complete` | Partner | **BKG-BE-002**: Marks activity completed and triggers wallet credit. |
| `POST` | `/bookings/:id/reschedule` | Partner | **BKG-BE-003**: Reschedules booking with strict slot capacity verification. |
| `GET` | `/earnings/analytics` | Partner | **ERN-BE-001**: Wallet balances, gross bookings, commission, and settlements. |

---

### 4.9 Booking & Order Fulfillment Service (`booking-service`)
- **Port:** `3014`
- **Internal Database:** `postgres` (Schema: `bookings`)
- **Responsibilities:** Central checkout orchestration, QR ticket issuance, coupon discounts, travel insurance, cross-service fulfillment.

#### API Endpoints:
| Method | Endpoint | Auth | Description | Payload / Query |
|---|---|:---:|---|---|
| `GET` | `/api/v1/bookings/my-bookings` | JWT | Lists unified user bookings across Bus, Cab, Hotel, Package, Adventure. | Query: `status`, `type` |
| `GET` | `/api/v1/bookings/:id` | JWT | Comprehensive booking dossier, QR token, and ticket invoice. | Param `id` |
| `POST` | `/api/v1/bookings/create` | JWT | Creates a master order in `PENDING` state and holds upstream inventory. | Booking creation DTO |
| `POST` | `/api/v1/bookings/confirm-payment` | JWT | Finalizes order upon Razorpay payment capture and calls upstream sync. | `{"booking_id": "...", "payment_id": "..."}` |
| `POST` | `/api/v1/bookings/:id/cancel` | JWT | Initiates refund evaluation and calls upstream seat/room cancellation hooks. | `{"reason": "Plan changed"}` |
| `POST` | `/api/v1/bookings/offers/apply` | JWT | Validates and applies promotional coupon code to calculate discount. | `{"code": "NIKLOFIRST", "amount": 1000}` |

---

### 4.10 AI Multi-Modal Journey Planner Service (`ai-planner-service`)
- **Port:** `3015`
- **Internal Database:** `postgres` (Schema: `ai_planner`)
- **Responsibilities:** End-to-end multi-modal routing graphs, smart travel cushions, automated combined checkout, weather/delay alerts.

#### API Endpoints:
| Method | Endpoint | Auth | Description | Payload / Query |
|---|---|:---:|---|---|
| `POST` | `/api/v1/ai-planner/plan-journey` | None | Generates end-to-end multi-modal route options linking cab + bus + hotel. | `{"origin": "...", "destination": "...", "date": "...", "budget": "MODERATE"}` |
| `POST` | `/api/v1/ai-planner/book-multimodal` | JWT | Concurrently books all legs in a single transactional journey batch. | `{"journey_id": "...", "legs": [...]}` |
| `GET` | `/api/v1/ai-planner/saved-journeys` | JWT | Lists saved or recurring journey plans. | None |
| `POST` | `/api/v1/ai-planner/save-journey` | JWT | Saves journey itinerary to user profile. | `{"title": "Goa Trip", "itinerary": {...}}` |
| `DELETE`| `/api/v1/ai-planner/saved-journeys/:id`| JWT | Deletes saved itinerary. | Param `id` |
| `GET` | `/api/v1/ai-planner/alerts` | JWT | Real-time weather, delay, or gate change notifications for active journeys. | None |

---

### 4.11 Payment & Wallet Service (`payment-service`)
- **Port:** `3007`
- **Internal Database:** `niklo_payment`
- **Responsibilities:** Razorpay Order creation, signature verification, in-app digital wallet top-up, refunds, automated Webhooks.

#### API Endpoints:
| Method | Endpoint | Auth | Description | Payload / Query |
|---|---|:---:|---|---|
| `POST` | `/api/v1/payment/orders/create` | JWT | Creates Razorpay order with currency INR and receipt reference. | `{"amount": 2500, "booking_id": "..."}` |
| `POST` | `/api/v1/payment/orders/verify` | JWT | Cryptographically verifies Razorpay HMAC SHA256 signature. | `{"razorpay_order_id": "...", "razorpay_payment_id": "...", "razorpay_signature": "..."}` |
| `POST` | `/api/v1/payment/webhooks/razorpay` | None | Secure webhook receiver validating `x-razorpay-signature`. | Raw Razorpay Webhook Payload |
| `GET` | `/api/v1/payment/wallet` | JWT | Returns user digital wallet balance, loyalty points, and cashbacks. | None |
| `POST` | `/api/v1/payment/wallet/topup` | JWT | Adds funds to digital wallet via UPI / Card. | `{"amount": 1000}` |
| `GET` | `/api/v1/payment/wallet/transactions`| JWT | Wallet ledger history (credits, debits, refunds). | None |

---

### 4.12 Notification & Communications Service (`notification-service`)
- **Port:** `3009`
- **Internal Database:** `niklo_notification`
- **Responsibilities:** Firebase Cloud Messaging (FCM) push notifications, transactional SMS (MSG91/Twilio), email confirmations.

#### API Endpoints:
| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `POST` | `/api/v1/notify/fcm-token` | JWT | Registers user/driver device FCM token for targeted push notifications. |
| `GET` | `/api/v1/notifications` | JWT | Returns in-app notification center inbox. |
| `PUT` | `/api/v1/notifications/:id/read` | JWT | Marks notification as read. |
| `POST` | `/api/v1/notify/internal/send` | Secret | Inter-service push trigger for booking confirmations and SOS broadcasts. |

---

### 4.13 Admin BFF & Control Plane Service (`admin-service`)
- **Port:** `3008`
- **Internal Database:** `postgres`
- **Responsibilities:** Backoffice administration, partner KYC approvals, financial settlements, platform analytics, audit logging.

#### API Endpoints (`/api/v1/admin`):
| Module | Method | Endpoint | Description |
|---|---|---|---|
| **Admins** | `POST` | `/auth/login` | Admin login issuing elevated credentials. |
| **Approvals** | `GET` | `/approvals/pending` | Lists pending verification documents across Drivers, Hotels, Adventures. |
| **Approvals** | `POST` | `/approvals/:id/verify` | Approves or rejects partner KYC application with audit trail. |
| **Bookings** | `GET` | `/bookings` | Master ledger of all bookings across all 5 verticals. |
| **Payouts** | `GET` | `/payouts` | Lists pending and processed vendor disbursements. |
| **Payouts** | `POST` | `/payouts/:id/approve`| Manually releases settlement payout to vendor bank account. |
| **System** | `GET` | `/system/health` | Status and ping latency across all 12 microservices. |
| **Audit** | `GET` | `/audit-logs` | Tamper-proof log of administrative actions. |

---

### 4.14 Admin Next.js Frontend Dashboard (`admin-frontend`)
- **Port:** `3000`
- **Framework:** Next.js 14, React 18, Tailwind CSS, Lucide Icons, Recharts.
- **Features:** Real-time KPI dashboards, interactive map tracking active rides, partner verification queues, dispute mediation, and financial reporting.

---

## 5. Database Architecture & Data Models Reference

The platform utilizes a hybrid architecture: dedicated PostgreSQL logical databases per service combined with shared Redis clusters for real-time state.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        PostgreSQL Instance (5432)                      │
├─────────────────┬──────────────────┬─────────────────┬─────────────────┤
│   niklo_auth    │    niklo_user    │    niklo_bus    │   niklo_hotel   │
│  (Users, Tokens)│(Profiles, Wish)  │(Buses, Schedules│ (Hotels, Rooms, │
│                 │                  │   & Operators)  │    Bookings)    │
├─────────────────┼──────────────────┼─────────────────┼─────────────────┤
│   niklo_ride    │   niklo_driver   │  niklo_package  │ niklo_adventure │
│(Rides, Telemetry│(Drivers, Vehicles│(Tours, Packages │(Sports, Slots,  │
│    & Geofence)  │    & Earnings)   │   & Partners)   │    Wallets)     │
├─────────────────┼──────────────────┼─────────────────┼─────────────────┤
│  niklo_payment  │niklo_notification│    postgres     │                 │
│(Transactions,   │(FCM Tokens, Logs,│ (Central Orders │                 │
│ Wallets, Orders)│   Preferences)   │ & Admin Tables) │                 │
└─────────────────┴──────────────────┴─────────────────┴─────────────────┘
```

---

## 6. Real-Time WebSocket Protocol & State Machines

Real-time capabilities are orchestrated via **Socket.io** under `ride-service` (`ws://<gateway-host>/socket.io/` or `/ride`).

### Ride State Machine Lifecycle:
$$\text{SEARCHING} \longrightarrow \text{ACCEPTED} \longrightarrow \text{ARRIVED} \longrightarrow \text{IN\_PROGRESS} \longrightarrow \text{COMPLETED} \ / \ \text{CANCELLED}$$

```
   Passenger                           Ride Service                           Driver
      │                                     │                                    │
      │── emit('request_ride') ────────────>│                                    │
      │                                     │── emit('ride_offer') ─────────────>│
      │                                     │<── emit('accept_ride') ────────────│
      │<── emit('driver_assigned') ─────────│                                    │
      │                                     │<── emit('update_location') ────────│
      │<── emit('driver_location') ─────────│                                    │
      │                                     │<── emit('arrived_pickup') ─────────│
      │<── emit('ride_status: ARRIVED') ────│                                    │
      │── [Provides 4-digit OTP] ──────────>│                                    │
      │                                     │<── emit('start_trip', { otp }) ────│
      │<── emit('ride_status: IN_PROGRESS')─│                                    │
      │                                     │<── emit('complete_trip') ──────────│
      │<── emit('ride_status: COMPLETED') ──│── (Syncs Earnings & Payout) ──────>│
```

---

## 7. Deployment, Infrastructure & Operations Guide

### 7.1 Docker Compose Deployment
The entire stack is configured in [docker-compose.yaml](file:///d:/Digontom/niklo/docker-compose.yaml).

```bash
# 1. Pull latest verified container images
docker compose pull

# 2. Launch complete infrastructure in detached mode
docker compose up -d

# 3. Inspect status of all 14 container nodes
docker compose ps
```

### 7.2 Service Port Reference Matrix
| Service Name | Internal Container Port | Gateway URL Endpoint | Database Name |
|---|:---:|---|---|
| `auth-service` | `3001` | `/api/v1/auth` | `niklo_auth` |
| `user-service` | `3002` | `/api/v1/user` | `niklo_user` |
| `bus-service` | `3003` | `/api/v1/bus` | `niklo_bus` |
| `hotel-service` | `3004` | `/api/v1/hotels` | `niklo_hotel` |
| `ride-service` | `3005` | `/api/v1/ride` | `niklo_ride` |
| `driver-service` | `3011` | `/api/v1/driver` | `niklo_driver` |
| `package-service` | `3012` | `/api/v1/packages` | `niklo_package` |
| `adventure-service` | `3013` | `/api/v1/adventures` | `niklo_adventure` |
| `booking-service` | `3014` | `/api/v1/bookings` | `postgres` |
| `ai-planner-service`| `3015` | `/api/v1/ai-planner`| `postgres` |
| `payment-service` | `3007` | `/api/v1/payment` | `niklo_payment` |
| `notification-serv`| `3009` | `/api/v1/notify` | `niklo_notification` |
| `admin-service` | `3008` | `/api/v1/admin` | `postgres` |
| `admin-frontend` | `3000` | `/` | — |
| `postgres-db` | `5432` | — | Multiple schemas |
| `redis` | `6379` | — | Memory / PubSub |

---

*Report prepared and validated for Niklo Enterprise Platform Architecture.*
