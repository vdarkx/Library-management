# Library Management System (REST API)

Spring Boot REST API for managing books, members, and book issues. Uses **Java 17**, **Spring Web**, **Spring Security**, **JWT**, **Spring Data JPA**, **H2** (or MySQL — swap datasource), **Lombok**, and **Bean Validation**.

## Prerequisites

- JDK 17+
- Maven 3.9+ (or use the included Maven Wrapper: `mvnw` / `mvnw.cmd`)

## Run the application

```bash
./mvnw spring-boot:run
```

On Windows:

```bash
mvnw.cmd spring-boot:run
```

The API listens on **http://localhost:8080** (see `server.port` in `application.properties`).

## Web UI (React)

The `frontend/` app is **Vite + React + TypeScript + Tailwind + React Router** with **two consoles**:

| Area | Routes | Who |
|------|--------|-----|
| **Librarian (Admin)** | `/admin`, `/admin/books`, `/admin/issued`, `/admin/members`, `/admin/circulation` | Users with role `LIBRARIAN` |
| **Member (User)** | `/member`, `/member/loans`, `/member/profile` | Users with role `MEMBER` |

Shared auth:

- `/login` — JWT login (routing sends librarians to `/admin`, members to `/member`).
- `/register` — public signup (`MEMBER` only).

**Demo accounts** (see also login screen copy):

- Librarian: `librarian@library.com` / `librarian123`
- Member: `alice@example.com` / `member123`

Run locally:

1. Start the API (port **8080**).
2. In another terminal:

```bash
cd frontend
npm install
npm run dev
```

3. Open **http://localhost:5173/login**. The dev server proxies `/api/*` to the backend.

Optional: set `VITE_API_URL=http://localhost:8080` if you prefer direct calls (ensure `app.cors.allowed-origins` includes your UI origin).

Production build:

```bash
cd frontend
npm run build
```

Static files are emitted to `frontend/dist/`.

## Authentication (JWT)

- **Login:** `POST /auth/login` with `{ "email", "password" }` → `{ accessToken, tokenType, memberId, name, email, role }`.
- **Self-register (member):** `POST /auth/register` with `{ "name", "email", "password" }` (minimum password length 6).

Send `Authorization: Bearer <accessToken>` on protected routes.

Configuration keys in `application.properties`:

- `app.jwt.secret` — HS256 secret (**must be ≥ 32 characters**).
- `app.jwt.expiration-ms` — token lifetime (default 24h).
- `app.security.enabled` — set `false` in tests (`src/test/resources/application.properties`) to bypass JWT filters.

## Roles & API access

| Area | Librarian (`ROLE_LIBRARIAN`) | Member (`ROLE_MEMBER`) |
|------|------------------------------|-------------------------|
| Books CRUD (`POST/PUT/DELETE /books`, `GET /books`) | Yes | No |
| Browse (`GET /books/available`, search under `/books/search/**`) | Yes (with token) | Yes |
| Members (`/members/**`) | Yes | No |
| Circulation (`/issues/**`) | Yes | No |
| Desk stats & all active loans (`/admin/**`) | Yes | No |
| Own profile (`GET /member/me`) | Yes | Yes |
| Own loans (`GET /member/me/issues`) | No | Yes |

### MySQL instead of H2

Add the MySQL driver to `pom.xml`, then point Spring at your database, for example:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/library?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=library
spring.datasource.password=secret
spring.jpa.hibernate.ddl-auto=update
```

Keep `app.jwt.secret` and CORS origins aligned with your deployment hosts.

## H2 console

With default settings, the H2 console is enabled:

- URL: http://localhost:8080/h2-console  
- JDBC URL: `jdbc:h2:mem:librarydb`  
- Username: `sa`  
- Password: *(empty)*  

## Sample data

On startup, `SampleDataLoader` inserts sample books and accounts (when empty): two members, one librarian, all with known passwords — see **Web UI** demo credentials above.

## Business rules

- A book can be **issued** only if `available` is `true`.
- A member may have at most **3 active issues** (issues with no `returnDate`).
- Returning a book sets `returnDate` and marks the book **available** again.
- `GET /members/{id}/books` returns **active** issues for that member (not returned yet).

## REST endpoints (selected)

**Public**

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/login` | Obtain JWT |
| POST | `/auth/register` | Register `MEMBER` |

**Librarian** — requires `Authorization: Bearer …` and role `LIBRARIAN`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/books` | Add book |
| PUT | `/books/{id}` | Update title/author |
| DELETE | `/books/{id}` | Delete book (only if not issued / unavailable) |
| GET | `/books` | List all books |
| GET | `/members` | List members (`MemberResponse` includes `role`) |
| POST | `/members` | Register reader `{ name, email, password }` |
| GET | `/members/{id}` | Member detail |
| GET | `/members/{id}/books` | Member’s active loans |
| POST | `/issues/issue` | Issue `{ bookId, memberId }` |
| PUT | `/issues/return/{issueId}` | Return |
| GET | `/admin/dashboard/stats` | `{ totalBooks, availableBooks, issuedBooks, totalMembers }` |
| GET | `/admin/issues/active` | All active loans |

**Authenticated member portal**

| Method | Path | Description |
|--------|------|-------------|
| GET | `/books/available` | Available titles |
| GET | `/books/search/title?title=…` | Search (member/librarian) |
| GET | `/books/search/author?author=…` | Search (member/librarian) |
| GET | `/member/me` | Profile (`MEMBER` or `LIBRARIAN`) |
| GET | `/member/me/issues` | **`MEMBER` only** — active loans for logged-in user |

## Sample requests and responses

### Add book — `POST /books`

**Request**

```http
POST /books HTTP/1.1
Content-Type: application/json

{
  "title": "Design Patterns",
  "author": "Gang of Four"
}
```

**Response** `201 Created`

```json
{
  "bookId": 4,
  "title": "Design Patterns",
  "author": "Gang of Four",
  "available": true
}
```

### Issue book — `POST /issues/issue`

**Request**

```http
POST /issues/issue HTTP/1.1
Content-Type: application/json

{
  "bookId": 1,
  "memberId": 1
}
```

**Response** `201 Created`

```json
{
  "issueId": 1,
  "issueDate": "2026-05-12",
  "returnDate": null,
  "book": {
    "bookId": 1,
    "title": "Clean Code",
    "author": "Robert C. Martin",
    "available": false
  },
  "member": {
    "memberId": 1,
    "name": "Alice Reader",
    "email": "alice@example.com"
  }
}
```

### Return book — `PUT /issues/return/{issueId}`

**Response** `200 OK`

```json
{
  "issueId": 1,
  "issueDate": "2026-05-12",
  "returnDate": "2026-05-12",
  "book": {
    "bookId": 1,
    "title": "Clean Code",
    "author": "Robert C. Martin",
    "available": true
  },
  "member": {
    "memberId": 1,
    "name": "Alice Reader",
    "email": "alice@example.com"
  }
}
```

### Validation error — `400 Bad Request`

```json
{
  "timestamp": "2026-05-12T06:30:00.123Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/books",
  "fieldErrors": {
    "title": "Title is required"
  }
}
```

## Postman

Import `postman/Library-Management.postman_collection.json` into Postman. Set the collection variable `baseUrl` if your server runs on a different host or port.

## Project layout

```
src/main/java/com/library/management/
├── LibraryManagementApplication.java
├── config/          # Sample data loader
├── controller/      # REST controllers
├── dto/             # Request/response DTOs
├── entity/          # JPA entities
├── exception/       # Custom exceptions + global handler
├── repository/      # Spring Data JPA
└── service/         # Business logic
```

## Tests

```bash
./mvnw test
```
