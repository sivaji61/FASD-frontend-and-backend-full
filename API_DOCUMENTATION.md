# WorkshopHub — REST API Documentation

**Base URL (Local):** `http://localhost:8080`
**Base URL (Production):** `https://workshophub-backend.onrender.com`

All protected endpoints require:
```
Authorization: Bearer <JWT_TOKEN>
```

All responses follow this envelope:
```json
{ "success": true, "message": "...", "data": { ... } }
```

---

## Auth — `/api/auth`

### POST `/api/auth/register`
**Body:** `{ "fullName", "email", "password" (min 6) }`
**Response 201:** `{ token, type, id, email, fullName, role }`
**Error 400:** Email already registered

### POST `/api/auth/login`
**Body:** `{ "email", "password" }`
**Response 200:** `{ token, type, id, email, fullName, role }`
**Error 401:** Invalid credentials

---

## Workshops — `/api/workshops`

| Method | Path                              | Auth       | Description                    |
|--------|-----------------------------------|------------|--------------------------------|
| GET    | `/api/workshops`                  | Public     | List all (filter: `?search=`, `?status=`) |
| GET    | `/api/workshops/{id}`             | Public     | Get by ID                      |
| POST   | `/api/workshops`                  | ADMIN only | Create workshop                |
| PUT    | `/api/workshops/{id}`             | ADMIN only | Update workshop                |
| DELETE | `/api/workshops/{id}`             | ADMIN only | Delete workshop                |
| POST   | `/api/workshops/{id}/register`    | USER only  | Register current user          |
| DELETE | `/api/workshops/{id}/register`    | USER only  | Unregister current user        |
| GET    | `/api/workshops/my-workshops`     | USER only  | Get enrolled workshops         |
| POST   | `/api/workshops/{id}/materials`   | ADMIN only | Add training material          |
| DELETE | `/api/workshops/materials/{mid}`  | ADMIN only | Delete training material       |

### Workshop Request Body
```json
{
  "title": "React Patterns",
  "description": "...",
  "instructor": "Dr. Jane Smith",
  "date": "2025-06-15",
  "time": "10:00:00",
  "duration": 120,
  "capacity": 50,
  "thumbnailUrl": "https://...",
  "meetingLink": "https://meet.google.com/...",
  "status": "UPCOMING"
}
```

### Workshop Response
```json
{
  "id": 1, "title": "...", "description": "...",
  "instructor": "...", "date": "2025-06-15", "time": "10:00:00",
  "duration": 120, "capacity": 50, "registeredCount": 23,
  "status": "UPCOMING", "thumbnailUrl": "...", "meetingLink": "...",
  "createdAt": "...", "updatedAt": "...",
  "materials": [], "isUserRegistered": false
}
```

### Material Request Body
```json
{ "title": "Slides", "description": "...", "url": "https://...", "type": "PDF" }
```
Types: `PDF`, `VIDEO`, `LINK`, `SLIDE`

---

## Users — `/api`

| Method | Path                    | Auth       | Description           |
|--------|-------------------------|------------|-----------------------|
| GET    | `/api/users/me`         | Any auth   | Get current user      |
| GET    | `/api/admin/users`      | ADMIN only | List all users        |
| GET    | `/api/admin/users/{id}` | ADMIN only | Get user by ID        |
| DELETE | `/api/admin/users/{id}` | ADMIN only | Delete user           |
| GET    | `/api/admin/dashboard`  | ADMIN only | Dashboard stats       |

### Dashboard Stats Response
```json
{
  "totalWorkshops": 12, "upcomingWorkshops": 5,
  "liveWorkshops": 1,   "completedWorkshops": 6,
  "totalUsers": 87,     "totalRegistrations": 243
}
```

---

## Error Codes

| Code | Meaning                            |
|------|------------------------------------|
| 200  | OK                                 |
| 201  | Created                            |
| 400  | Bad Request / Validation Error     |
| 401  | Unauthorized (no/invalid JWT)      |
| 403  | Forbidden (wrong role)             |
| 404  | Resource Not Found                 |
| 500  | Internal Server Error              |

Validation errors return field-level detail:
```json
{
  "success": false, "message": "Validation failed",
  "data": { "title": "Title is required", "duration": "Must be at least 15 minutes" }
}
```

---

## Database Schema (auto-created by JPA)

```
users (id, email, full_name, password, role, created_at, updated_at)
workshops (id, title, description, instructor, date, time, duration,
           capacity, status, thumbnail_url, meeting_link, created_at, updated_at)
workshop_registrations (workshop_id FK, user_id FK)  -- join table
training_materials (id, title, description, url, type, workshop_id FK, created_at)
```
