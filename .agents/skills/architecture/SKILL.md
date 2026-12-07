# Architecture

## Structure

- `src/app/`: routes and API handlers.
- `src/components/`: reusable UI.
- `src/features/<feature>/`: feature-specific types, views and components.
- `src/lib/`: cross-feature infrastructure.
- `src/lib/database/`: contracts, guards, client and repository.
- `prisma/`: schema, migrations and seed.

Use `@/*` imports for `src/*`.

## Data flow

- Components must not import Prisma or `@prisma/client`.
- Components use the database client or a React data hook.
- Browser code does not call Prisma directly.
- API routes call repositories.
- Prisma operations live only in the server repository.
- Mutable store data belongs in PostgreSQL and is accessed through API routes
  and repositories.
- Keep genuinely static presentation defaults in typed code constants, not in
  mock database modules.

## Separation

- Keep infrastructure separate from domain/UI types.
- Keep request DTO and runtime validation types near database contracts.
- Do not duplicate data mapping across components.
- Preserve the existing cart storage separately from database storage.
