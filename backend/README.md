# Backend

- IMPORTANT: IGNORE `services/db/README.md` and `types/README.md`: WE DON'T NEED HANDWRITTEN DB HANDLERS OR HANDWRITTEN `.type.ts` FILES PER ENTITY USING PRISMA, SO FOLLOW THIS GUIDE INSTEAD.
- Run `npx prisma studio` to easily view entities and migration history in your desktop browser.

## Adding a new entity

### 1. Define the model

Add the model to `prisma/schema.prisma`.

### 2. Create and apply the migration

The `db` container must be running first (`docker compose up -d db`). Then, from the repo root:

```
docker compose run --rm backend npx prisma migrate dev --name _____ #Set a name for the migration
```

### 3. (Optional) Seed sample data

Add to `prisma/seed.ts`, then run:

```
docker compose run --rm backend npx prisma db seed
```

### 4. Write route handlers

Create `routes/api/<entity>.ts`. Simply mport the shared client from `services/db.ts`

Use a `Prisma.<Model>Select` object (see `publicUserSelect` in `routes/api/users.ts`) when you need to exclude sensitive columns (e.g. `passwordHash`) from API responses.

## Troubleshooting & Notes

- IDE shows type errors for a model that should exist: the generated client is stale, run `docker compose run --rm backend npx prisma generate`.
- Full rebuild needed (`docker compose up -d --build`): only when `package.json`/`Dockerfile` changed. Schema/code edits don't need it (bind mount + watch mode picks them up live).

## Environment Variables

- Inside Docker: `DATABASE_URL` is set directly in `docker-compose.yml`'s `backend` service, pointing at the `db` service by name (`...@db:5432/...`). This always takes priority over anything in `.env`.
- On your host (like running `npx prisma studio` outside Docker): `backend/.env`'s `DATABASE_URL` is used instead, pointing at `localhost:5432` via the `db` container's published port
