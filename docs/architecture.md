# CrowdSurf Architecture

```mermaid
flowchart LR
    people["Platform users<br/>User / Organizer / Admin"]

    subgraph deployment["GCP VM / Docker Compose"]
        subgraph frontend["Frontend container :5173"]
            pages["React pages<br/>Auth, Events, Tickets, Admin Dashboard"]
            access["AuthContext<br/>ProtectedRoute"]
            client["API client<br/>requestJson"]

            access -->|"Controls page access"| pages
            pages --> client
            access --> client
        end

        subgraph backend["Backend container :3000"]
            middleware["Express middleware<br/>CORS, cookies, JSON, JWT"]
            api["API router<br/>/api"]
            auth["Authentication<br/>login, register, refresh, logout"]
            features["Platform APIs<br/>users, events, tickets, likes"]
            photos["Photo API<br/>upload and serving"]
            admin["Admin API<br/>ADMIN roleGuard"]
            prisma["Prisma ORM"]
            files[("Local uploads/")]

            middleware --> api
            api --> auth
            api --> features
            api --> photos
            api --> admin
            auth --> prisma
            features --> prisma
            photos --> prisma
            admin --> prisma
            photos <--> files
        end

        database[("PostgreSQL :5432<br/>Prisma-managed application data")]

        prisma --> database
    end

    people -->|"Open web application"| pages
    client <-->|"HTTP JSON / multipart<br/>HttpOnly auth cookies"| middleware
```

## Request Flow

1. The browser loads the React application from the frontend container.
2. React pages call the Express API through `requestJson`.
3. When a valid JWT cookie exists, Express adds the verified user and role to the request.
4. Protected backend routes use `roleGuard`; admin routes only allow the `ADMIN` role.
5. Route handlers use Prisma to read and update PostgreSQL.
6. Photo metadata is stored in PostgreSQL, while uploaded image files are stored in the backend `uploads/` directory.

`ProtectedRoute` controls what the frontend displays, but backend `roleGuard` is the security check that prevents unauthorized API access.
