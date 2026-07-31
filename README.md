# CrowdSurf

[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/lywCqags)

CrowdSurf is an event photo-sharing platform developed by SFU CMPT 372 Group 15. Users can create events, join with tickets, upload event photos, and like photos from an event gallery.

## Features

- Register and log in with a username or email.
- JWT access and refresh-token authentication using HttpOnly cookies.
- Create, view, update, and delete events.
- Create, claim, list, and delete event tickets.
- Upload up to 20 photos at a time.
- View photos belonging to a specific event.
- Like photos using an event ticket.
- Store application data in PostgreSQL through Prisma ORM.
- View API documentation through Swagger UI.

## Architecture

![CrowdSurf architecture](docs/architecture-image.png)

The frontend communicates with the Express API using JSON requests and multipart requests for photo uploads. Express uses Prisma for database access. Photo information is stored in PostgreSQL, while the image files are stored in the backend `uploads/` directory.

The editable Mermaid version is available in [docs/architecture.md](docs/architecture.md).

The diagram represents the complete target system, including the role-based administration feature developed on its related feature branch.

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, React Router |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL 16 |
| ORM | Prisma |
| Authentication | JSON Web Tokens, bcrypt, HttpOnly cookies |
| File uploads | Multer |
| API documentation | OpenAPI, Swagger UI |
| Testing | Node test runner, Supertest |
| Development | Docker Compose |

## Project Structure

```text
.
├── backend/
│   ├── prisma/             # Schema, migrations, and seed data
│   ├── routes/api/         # Express API route handlers
│   ├── services/           # Database, authentication, and mail services
│   ├── tests/              # Backend tests
│   ├── app.ts              # Express application setup
│   └── server.ts           # Backend entry point
├── frontend/
│   └── src/
│       ├── components/     # Shared React components
│       ├── context/        # Authentication context
│       ├── pages/          # Application pages
│       ├── styles/         # Global styles
│       └── types/          # Frontend TypeScript types
├── docs/                   # Architecture documentation
└── docker-compose.yml      # Local development services
```

## Local Development

### Requirements

- Git
- Node.js 22 or newer
- Docker Desktop
- OpenSSL

### 1. Clone the Repository

```bash
git clone git@github.com:bobbychan-cmpt/final-project-group-15.git
cd final-project-group-15
```

Install the shared Swagger packages from the repository root:

```bash
npm install
```

### 2. Start PostgreSQL

The following command starts only the database container:

```bash
docker compose up -d db
```

Check that it is healthy:

```bash
docker compose ps
```

### 3. Generate JWT Keys

The backend signs JWTs with an ES256 key pair. Generate the ignored local key files from the repository root:

```bash
openssl ecparam -name prime256v1 -genkey -noout -out backend/keys/privkey.pem
openssl pkey -in backend/keys/privkey.pem -pubout -out backend/keys/pubkey.pem
```

Never commit the generated private key.

### 4. Configure the Backend

Create `backend/.env`:

```env
DATABASE_URL=postgresql://crowdsurf:changeme@localhost:5432/crowdsurf
PORT=3000
ENVIRONMENT=development
FRONTEND_DEV_ORIGIN=http://localhost:5173
```

The database values match the defaults in `docker-compose.yml`.

### 5. Start the Backend

```bash
cd backend
npm install
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

The backend runs at `http://localhost:3000`.

### 6. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:3000
```

Start Vite:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Local URLs

| Service | URL |
| --- | --- |
| Frontend | `http://localhost:5173` |
| Backend health check | `http://localhost:3000/api/health` |
| Swagger API documentation | `http://localhost:3000/api-docs` |
| PostgreSQL | `localhost:5432` |

Test the API from a terminal:

```bash
curl http://localhost:3000/api/health
```

Expected response:

```json
{"status":"ok"}
```

## Seed Data

Running `npm run prisma:seed` creates the following accounts:

| Username | Email | Role | Password |
| --- | --- | --- | --- |
| `johndoe123` | `johndoe@example.com` | User | `password123` |
| `coachella` | `info@coachella.com` | Organizer | `password123` |

It also creates the **Coachella 2027** event with invite code `COACHELLA2027` and one sample photo.

## Useful Commands

Run backend tests:

```bash
cd backend
npm test
```

Run frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

Open Prisma Studio:

```bash
cd backend
npx prisma studio
```

Regenerate the Prisma client after changing `schema.prisma`:

```bash
cd backend
npm run prisma:generate
```

Create a new migration while the database is running:

```bash
cd backend
npx prisma migrate dev --name migration_name
```

Stop the database container:

```bash
docker compose down
```

Delete the database volume and start with an empty database:

```bash
docker compose down -v
```

The `-v` command permanently deletes local database data.

## Environment Variables

| Variable | Purpose | Default |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string | None |
| `PORT` | Express server port | `3000` |
| `ENVIRONMENT` | Enables development behavior such as CORS | `prod` |
| `FRONTEND_DEV_ORIGIN` | Allowed frontend origin in development | `http://localhost:5173` |
| `VITE_API_URL` | Backend URL used by the frontend | `http://localhost:3000` locally |
| `PRIVKEY_PATH` | JWT private key path | `keys/privkey.pem` |
| `PUBKEY_PATH` | JWT public key path | `keys/pubkey.pem` |
| `JWT_TTL` | JWT lifetime in seconds | `600` |
| `SESSION_TTL` | Refresh session lifetime in seconds | `604800` |
| `ROOT_DOMAIN` | Cookie domain in production | `localhost` |

SMTP variables are optional and are only needed when using `backend/services/mailer.ts`.

## API Routes

| Prefix | Purpose |
| --- | --- |
| `/api/auth` | Registration, login, session lookup, and token refresh |
| `/api/users` | User records |
| `/api/events` | Event management |
| `/api/photos` | Photo listing, upload, and serving |
| `/api/tickets` | Ticket management and account assignment |
| `/api/likes` | Event photo likes |

See Swagger UI at `/api-docs` for endpoint details.

## Deployment

- GitHub: [bobbychan-cmpt/final-project-group-15](https://github.com/bobbychan-cmpt/final-project-group-15)
- GCP project: `cmpt372-group15`
- VM: [http://8.231.249.171/](http://8.231.249.171/)

## Team

SFU CMPT 372, Summer 2026, Group 15.
