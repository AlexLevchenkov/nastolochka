# Database

## Stack

- PostgreSQL.
- Prisma.
- `DATABASE_URL` only for database connection configuration.
- Prisma client and SQL logic only in server-side repository code.

## Contracts

- Define request and response types centrally.
- Validate external input with runtime guards.
- Return JSON `{ error: string }` for API failures.
- Use `400` for invalid input and `500` for server/repository failures.
- Do not expose credentials or Prisma internals to clients.

## Repository

- API routes call `StoreRepository`.
- Prisma implementation lives in the server repository.
- Components call `/api/store` through the database client.
- Refresh UI state after successful mutations.

## Prisma

- Store migrations in `prisma/migrations/`.
- Store seed data in `prisma/seed.ts`.
- Use `npm run db:generate`, `db:migrate`, `db:seed` and `db:deploy`
  for their documented purposes.
