# Purakam Backend API Reference

Base URL: `https://purakam-backend.onrender.com`

## General Headers

- `Accept: application/json`
- `Content-Type: application/json`
- `Authorization: Bearer <token>` (required for authenticated routes)

---

## 1. Auth Routes

### 1.1 Register User
- Method: `POST`
- URL: `/api/auth/register`
- Purpose: Create a new customer or partner account.
- Body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "phone": "9876543210",
  "address": "Mumbai, India",
  "role": "customer"
}
```
- Notes: `role` can be `customer` or `partner`.

### 1.2 Login
- Method: `POST`
- URL: `/api/auth/login`
- Purpose: Authenticate an existing user and return a JWT.
- Body:
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

### 1.3 Google Login
- Method: `POST`
- URL: `/api/auth/google`
- Purpose: Login or sign up using Google information. Creates a user if necessary.
- Body:
```json
{
  "email": "john@example.com",
  "name": "John Doe"
}
```

### 1.4 Get Current User
- Method: `GET`
- URL: `/api/auth/me`
- Purpose: Return the authenticated user's profile and refresh their token.
- Body: none
- Required header: `Authorization: Bearer <token>`

---

## 2. Public Routes

### 2.1 Get Service Categories
- Method: `GET`
- URL: `/api/services`
- Purpose: Retrieve all available service categories.
- Body: none
- Example response item:
```json
{
  "id": 1,
  "name": "Electrician",
  "icon_key": "electrician",
  "description": "Home wiring, repairs, and electrical maintenance.",
  "base_price": 300.0
}
```

### 2.2 Get Partners
- Method: `GET`
- URL: `/api/partners`
- Purpose: List partners with optional category filtering.
- Query string (optional): `?category=Electrician`
- Body: none

---

## 3. Partner Routes

### 3.1 Update Partner Profile
- Method: `PUT`
- URL: `/api/partner/profile`
- Purpose: Update a partner's service category, rate, availability, and bio.
- Required header: `Authorization: Bearer <token>`
- Body:
```json
{
  "service_category": "Electrician",
  "hourly_rate": 450.0,
  "availability_status": true,
  "bio": "Experienced electrician for home repairs."
}
```

### 3.2 Update Partner Location
- Method: `PUT`
- URL: `/api/partner/location`
- Purpose: Update the partner's latitude/longitude location.
- Required header: `Authorization: Bearer <token>`
- Body:
```json
{
  "latitude": 19.0760,
  "longitude": 72.8777
}
```

---

## 4. Booking Routes

### 4.1 Create Booking
- Method: `POST`
- URL: `/api/bookings`
- Purpose: Create a new service booking request.
- Required header: `Authorization: Bearer <token>`
- Body:
```json
{
  "service_category": "Electrician",
  "booking_date": "2026-06-20",
  "time_slot": "14:00-16:00",
  "details": "Fix living room lighting",
  "price": 500.0,
  "address": "123 Main Street, Mumbai",
  "payment_method": "UPI",
  "latitude": 19.0760,
  "longitude": 72.8777,
  "partner_id": null,
  "area_name": "South Mumbai",
  "pincode": "400001"
}
```
- Notes: `area_name` must be one of the supported Mumbai/Thane/Navi Mumbai regions and `pincode` must be a local 6-digit code.

### 4.2 Create Razorpay Order
- Method: `POST`
- URL: `/api/bookings/{booking_id}/order`
- Purpose: Generate a payment order for a booking.
- Required header: `Authorization: Bearer <token>`
- Body: none

### 4.3 Verify Payment
- Method: `POST`
- URL: `/api/bookings/{booking_id}/verify-payment`
- Purpose: Verify Razorpay payment signature and mark payment completed.
- Required header: `Authorization: Bearer <token>`
- Body:
```json
{
  "razorpay_payment_id": "pay_ABC123",
  "razorpay_order_id": "order_ABC123",
  "razorpay_signature": "signature_value"
}
```

### 4.4 Get Bookings
- Method: `GET`
- URL: `/api/bookings`
- Purpose: Retrieve bookings for the authenticated customer or partner.
- Required header: `Authorization: Bearer <token>`
- Body: none

### 4.5 Get Incoming Bookings for Partner
- Method: `GET`
- URL: `/api/partner/incoming-bookings`
- Purpose: Fetch requested bookings matching the authenticated partner's service category.
- Required header: `Authorization: Bearer <token>`
- Body: none

### 4.6 Decline Booking
- Method: `POST`
- URL: `/api/bookings/{booking_id}/decline`
- Purpose: Partner declines a booking request.
- Required header: `Authorization: Bearer <token>`
- Body: none

### 4.7 Update Booking Status
- Method: `PUT`
- URL: `/api/bookings/{booking_id}/status`
- Purpose: Change booking status for partner or customer actions.
- Required header: `Authorization: Bearer <token>`
- Query parameters / body form: `new_status` and optional `otp`.
- Example JSON body:
```json
{
  "new_status": "accepted",
  "otp": null
}
```
- Notes:
  - Partners can set `accepted`, `on_the_way`, `in_progress`, `completed`.
  - Customers can set `cancelled` when allowed.
  - `otp` is required when moving to `in_progress`.

---

## 5. Review Route

### 5.1 Submit Review
- Method: `POST`
- URL: `/api/reviews`
- Purpose: Submit a review for a completed booking.
- Required header: `Authorization: Bearer <token>`
- Body:
```json
{
  "booking_id": 123,
  "rating": 5,
  "comment": "Great service!"
}
```

---

## 6. File Upload Route

### 6.1 Upload Booking Attachment
- Method: `POST`
- URL: `/api/bookings/{booking_id}/upload`
- Purpose: Upload a file attachment for a booking.
- Required header: `Authorization: Bearer <token>`
- Content type: `multipart/form-data`
- Form fields:
  - `file` (single upload) or `files` (multiple files)
- Notes: Supported file extensions include `.jpg`, `.jpeg`, `.png`, `.gif`, `.mp4`, `.mov`, `.avi`, `.mkv`, `.webm`.

---

## 7. Chat Routes

### 7.1 Get Booking Messages
- Method: `GET`
- URL: `/api/bookings/{booking_id}/messages`
- Purpose: Retrieve chat messages for a booking.
- Required header: `Authorization: Bearer <token>`
- Body: none

### 7.2 Send Booking Message
- Method: `POST`
- URL: `/api/bookings/{booking_id}/messages`
- Purpose: Send a message in the booking chat.
- Required header: `Authorization: Bearer <token>`
- Body:
```json
{
  "message_text": "Hello, I am on my way."
}
```

---

## 8. Admin Routes

### 8.1 Get Admin Stats
- Method: `GET`
- URL: `/api/admin/stats`
- Purpose: Retrieve overall admin dashboard statistics.
- Required header: `Authorization: Bearer <token>` (admin user only)
- Body: none

### 8.2 Get All Users
- Method: `GET`
- URL: `/api/admin/users`
- Purpose: Return a list of all users.
- Required header: `Authorization: Bearer <token>` (admin user only)
- Body: none

### 8.3 Get All Bookings
- Method: `GET`
- URL: `/api/admin/bookings`
- Purpose: Return a full booking history for admins.
- Required header: `Authorization: Bearer <token>` (admin user only)
- Body: none

### 8.4 Create a Service Category
- Method: `POST`
- URL: `/api/admin/services`
- Purpose: Add a new service category to the catalog.
- Required header: `Authorization: Bearer <token>` (admin user only)
- Body:
```json
{
  "name": "Carpentry",
  "icon_key": "carpentry",
  "description": "Wood repair, furniture assembly, and carpentry work.",
  "base_price": 350.0
}
```

### 8.5 Update a Service Category
- Method: `PUT`
- URL: `/api/admin/services/{service_id}`
- Purpose: Modify an existing service category.
- Required header: `Authorization: Bearer <token>` (admin user only)
- Body (any fields to change):
```json
{
  "name": "Home Electrical",
  "base_price": 320.0
}
```

### 8.6 Delete a Service Category
- Method: `DELETE`
- URL: `/api/admin/services/{service_id}`
- Purpose: Remove a service category from the catalog.
- Required header: `Authorization: Bearer <token>` (admin user only)
- Body: none
