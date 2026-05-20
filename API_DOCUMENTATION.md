# Smart Leads Dashboard — API Documentation

Base URL: `http://localhost:5000/api`

All protected endpoints require the `Authorization: Bearer <token>` header.

---

## Authentication

### POST /auth/register

Register a new user.

**Request Body**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "Password1",
  "role": "sales"
}
```

**Validation**
- `name`: 2–100 chars, required
- `email`: valid email, required, unique
- `password`: ≥8 chars, must contain uppercase, lowercase, digit
- `role`: `"admin"` | `"sales"` (optional, defaults to `"sales"`)

**Response 201**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "<jwt>",
    "user": {
      "_id": "...",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "role": "sales",
      "createdAt": "...",
      "updatedAt": "..."
    }
  }
}
```

**Errors**: `400` validation failed · `409` email already registered

---

### POST /auth/login

Authenticate and receive a JWT.

**Request Body**
```json
{
  "email": "jane@example.com",
  "password": "Password1"
}
```

**Response 200**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<jwt>",
    "user": { ... }
  }
}
```

**Errors**: `400` validation · `401` invalid credentials

---

### GET /auth/me 🔒

Returns the authenticated user's profile.

**Response 200**
```json
{
  "success": true,
  "message": "User profile retrieved",
  "data": {
    "user": { "id": "...", "email": "...", "role": "sales" }
  }
}
```

---

## Leads

All lead endpoints require authentication. Sales users only see/modify their own leads; admins see all.

---

### GET /leads 🔒

List leads with pagination, filtering, search, and sort.

**Query Parameters**

| Parameter | Type   | Values                                          | Default  |
|-----------|--------|-------------------------------------------------|----------|
| `page`    | number | any positive integer                            | `1`      |
| `limit`   | number | any positive integer                            | `10`     |
| `search`  | string | partial name or email                           | —        |
| `status`  | string | `New` \| `Contacted` \| `Qualified` \| `Lost`  | —        |
| `source`  | string | `Website` \| `Instagram` \| `Referral`         | —        |
| `sort`    | string | `latest` \| `oldest`                           | `latest` |

**Response 200**
```json
{
  "success": true,
  "message": "Leads retrieved successfully",
  "data": {
    "data": [ { ...lead }, ... ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 47,
      "itemsPerPage": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

---

### POST /leads 🔒

Create a new lead.

**Request Body**
```json
{
  "name": "Alex Johnson",
  "email": "alex@company.com",
  "status": "New",
  "source": "Website",
  "notes": "Interested in enterprise plan"
}
```

**Validation**
- `name`: 2–100 chars, required
- `email`: valid email, required
- `status`: enum (optional, defaults to `"New"`)
- `source`: enum, required
- `notes`: ≤1000 chars, optional

**Response 201**
```json
{
  "success": true,
  "message": "Lead created successfully",
  "data": { "lead": { ...lead } }
}
```

---

### GET /leads/:id 🔒

Get a single lead by ID. Sales users can only access their own leads.

**Response 200**
```json
{
  "success": true,
  "message": "Lead retrieved successfully",
  "data": {
    "lead": {
      "_id": "...",
      "name": "Alex Johnson",
      "email": "alex@company.com",
      "status": "Contacted",
      "source": "Website",
      "notes": "...",
      "createdBy": { "_id": "...", "name": "Jane Smith", "email": "..." },
      "createdAt": "...",
      "updatedAt": "..."
    }
  }
}
```

**Errors**: `400` invalid ID · `403` forbidden · `404` not found

---

### PUT /leads/:id 🔒

Update a lead. Sales users can only update their own leads.

**Request Body** (all fields optional)
```json
{
  "name": "Alexander Johnson",
  "status": "Qualified",
  "notes": "Ready for demo"
}
```

**Response 200**
```json
{
  "success": true,
  "message": "Lead updated successfully",
  "data": { "lead": { ...updatedLead } }
}
```

---

### DELETE /leads/:id 🔒

Delete a lead. Sales users can only delete their own leads.

**Response 200**
```json
{
  "success": true,
  "message": "Lead deleted successfully",
  "data": null
}
```

---

### GET /leads/export 🔒

Download all leads as a CSV file. Sales users export only their own leads.

**Response**: `text/csv` download with filename `leads.csv`

**CSV Columns**: `ID, Name, Email, Status, Source, Notes, Created At`

---

## Error Format

All errors follow this shape:

```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": ["Optional array of field-level errors"]
}
```

| Status | Meaning              |
|--------|----------------------|
| 400    | Bad request / validation |
| 401    | Unauthenticated      |
| 403    | Forbidden            |
| 404    | Not found            |
| 409    | Conflict (duplicate) |
| 429    | Rate limited         |
| 500    | Internal server error |

---

## Rate Limiting

`100 requests / 15 minutes` per IP on all `/api/*` routes.
Response on breach: `429 Too Many Requests`.

---

## Health Check

### GET /health

No auth required.

```json
{
  "success": true,
  "message": "Smart Leads API is running",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "environment": "production"
}
```
