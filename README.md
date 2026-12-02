# 🎟️ EventHive – Event & Ticket Booking API

EventHive is a backend API for managing events and ticket bookings. Users can register as attendees or organizers, explore events, book tickets, and manage their bookings. Organizers can create, update, and manage their own events.

## 🚀 Live Demo

- **Live Deployment:** https://eventhive-lemon.vercel.app
- **GitHub Repository Link:** https://github.com/Sultana247/EventHive_Assignment_2.git
- **Interview Video:** https://drive.google.com/file/d/1UBYkfFAQFjKTKIMdo0Kxu_lrw-jDkF_c/view?usp=sharing

## 🛠️ Technologies Used

- Node.js
- TypeScript
- Express.js
- PostgreSQL
- pg (PostgreSQL connection pool)
- JWT Authentication
- bcryptjs
- dotenv

## ✨ Features

- User registration and login with JWT authentication.
- Two user roles: `attendee` and `organizer`.
- Organizers can create, update, and delete their own events.
- Users can browse and search available events.
- Ticket booking with automatic seat availability checking.
- Automatic ticket price calculation.
- Users can view and cancel their bookings.
- Prevents booking an organizer's own event.
- Centralized error handling and input validation.

## ⚙️ Installation & Setup

**1. Clone the repository**

```bash
git clone https://github.com/Sultana247/EventHive_Assignment_2.git

cd EventHive_Assignment_2
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure environment variables**

Create a `.env` file in the root directory and add the following:

```env
PORT=8000
JWT_SECRET=your_secret_key
CONNECTION_STRING=your_db_connection_string

```



**4. Start the development server**

```bash
npm run dev
```

**5. Build and run for production**

```bash
npm run build
npm start
```

## 🔐 Authentication

Protected routes require a JWT token in the request header `Authorization` .

```http
Authorization: YOUR_JWT_TOKEN
```


**User Roles:**

| Role | Permissions |
|---|---|
| attendee | Browse events, book tickets, view and cancel own bookings |
| organizer | All attendee permissions except booking own events; can also manage own events |

## 📚 API Documentation

**Base URL:**

```http
http://localhost:8000/api/v1
```

### 1. Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register a new user |
| POST | `/auth/login` | Public | Login and receive JWT token |

**Signup – `/auth/signup`**

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@example.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional. It defaults to `attendee`.

**Login – `/auth/login`**

Request body:

```json
{
  "email": "sarah@example.com",
  "password": "securePassword123"
}
```

Returns a JWT token and user information.

### 2. Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/events` | Organizer | Create a new event |
| GET | `/events` | Public | Get all events |
| GET | `/events/:id` | Public | Get a single event |
| PATCH | `/events/:id` | Event owner | Update an event |
| DELETE | `/events/:id` | Event owner | Delete an event |

**Create Event – `POST /events`**

Request body:

```json
{
  "title": "TypeScript Workshop",
  "description": "Learn advanced TypeScript.",
  "category": "tech",
  "date": "2026-12-20T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 50,
  "price": 1500
}
```

**Get All Events – `GET /events`**

Optional search query:

```http
GET /events?search=TypeScript
```

Searches events by title or description.

**Get Single Event – `GET /events/:id`**

Example:

```http
GET /events/1
```

Returns event details, including organizer information.

**Update Event – `PATCH /events/:id`**

Request body (only fields you want to update):

```json
{
  "title": "Advanced TypeScript Workshop",
  "total_seats": 60
}
```

Available fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`.

Available seats are automatically recalculated when total seats are changed.

**Delete Event – `DELETE /events/:id`**

Only the event owner can delete an event. Events with confirmed bookings cannot be deleted.

### 3. Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/bookings` | Authenticated | Book event tickets |
| GET | `/bookings` | Authenticated | Get your bookings |
| PATCH | `/bookings/:id/cancel` | Booking owner | Cancel a booking |

**Book Tickets – `POST /bookings`**

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The system checks available seats and automatically calculates the total price.

**Get My Bookings – `GET /bookings`**

Returns the authenticated user's booking history, including event details.

**Cancel Booking – `PATCH /bookings/:id/cancel`**

Example:

```http
PATCH /bookings/1/cancel
```

Cancelling a booking restores the reserved seats to the event's available seat count.

## 📌 HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Invalid input or business rule violation |
| 401 | Missing or invalid authentication token |
| 403 | Permission denied |
| 404 | Resource not found |
| 409 | Duplicate or conflicting request |
| 500 | Internal server error |

## 👩‍💻 Developer

**Sultana Jahan**

GitHub: [@Sultana247](https://github.com/Sultana247)

Built as part of the Programming Hero Level 2 – Assignment 2.

