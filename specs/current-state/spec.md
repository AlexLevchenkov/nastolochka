# Current project state

Status: Implemented baseline

## Goal

Describe the functionality and architecture already present in Nastolochka so
future specs build on an explicit baseline instead of repeating completed work.

## Scope

- Customer storefront demo.
- Product catalog and category browsing.
- Shopping cart UI.
- Admin UI protected by database-backed authentication.
- PostgreSQL persistence through Prisma.
- API-based data access.
- Unit, Storybook and build validation.

## Out of scope

- Real payment processing.
- Real delivery/provider integration.
- A production order workflow.
- Server-side cart persistence.
- Public registration and password recovery.
- External identity providers and multi-factor authentication.

## Implemented routes

- `/` renders the storefront.
- `/admin` renders the authenticated admin UI.
- `/admin/login` renders the administrator login UI.
- `POST /api/admin/auth/login` creates an administrator session.
- `POST /api/admin/auth/logout` revokes an administrator session.
- `GET /api/admin/auth/me` returns the authenticated administrator.
- `GET /api/admin/users` and `POST /api/admin/users` manage owner-visible accounts.
- `PATCH /api/admin/users/[id]` changes an account role.
- `DELETE /api/admin/users/[id]` deactivates an account.
- `PATCH /api/admin/password` changes an account password.
- `GET /api/admin/sessions` lists active sessions.
- `DELETE /api/admin/sessions/[id]` revokes one session.
- `DELETE /api/admin/users/[id]/sessions` revokes all account sessions.
- `POST /api/orders` creates or returns an idempotent customer order.
- `GET /api/admin/orders` lists persisted customer orders.
- `GET /api/admin/orders/[id]` returns order details.
- `PATCH /api/admin/orders/[id]/status` changes an order status.
- `GET /api/store` returns the store snapshot.
- `PUT /api/store/products` replaces/saves the provided product list.
- `POST /api/store/products` creates or updates one product.
- `DELETE /api/store/products/[id]` deletes a product.
- `PUT /api/store/categories` creates or updates a category.
- `DELETE /api/store/categories/[name]` deletes an unused category.
- `PUT /api/store/settings` updates store settings.

## Customer storefront

The storefront supports:

- Game listing and category filtering.
- Search.
- Maximum price, two-player and sale filters.
- Cheap, expensive and popular ordering.
- Favorites in client state.
- Product details.
- Add/remove cart quantities.
- Demo checkout with static delivery and promotion examples.
- Server-backed checkout for purchase requests.
- Store name, slogan and contact information from the store snapshot.

The cart is browser-local under `nastolochka-cart`. It is not stored in PostgreSQL.

## Admin

The admin UI supports:

- Overview and demo order analytics.
- Product list, search and category filtering.
- Product create and edit.
- Product delete.
- Category create and edit.
- Category delete with protection for categories that contain products.
- Store settings edit.
- Login and logout.
- Server-side session validation for `/admin` and admin mutation APIs.
- Owner-only administrator account management.
- Administrator account creation and deactivation.
- Role changes between `owner` and `admin`.
- Password changes and session revocation.
- Persisted customer orders with item snapshots and contact data.
- Admin order details and status changes.

Admin orders and revenue remain demo data. Products, categories and store settings
are persisted through PostgreSQL.
Administrator accounts and sessions are persisted in PostgreSQL. Passwords are
stored only as scrypt hashes, while session records store hashed random tokens.
Administrator accounts have an `owner` or `admin` role. Owners manage
administrator accounts and sessions; regular administrators have no
account-management UI or API access.

## Database

PostgreSQL is the database provider. Prisma reads `DATABASE_URL`.

The project uses Prisma 7.10.1 and `@prisma/adapter-pg` for the PostgreSQL
runtime connection. `DATABASE_URL` is configured in `prisma.config.ts` and in
the generated Prisma client adapter; the `datasource` block no longer contains
a URL in `prisma/schema.prisma`.

The Prisma schema contains:

- `Category`
- `Product`
- `StoreSettings`
- `Order`
- `AdminUser`
- `AdminSession`
- `CustomerOrder`
- `CustomerOrderItem`

Relations and fields are defined in `prisma/schema.prisma`.

Initial schema migration and seed data are in `prisma/migrations/` and
`prisma/seed.ts`.

Database access follows this flow:

```text
React component
  -> database client
  -> /api/store route
  -> StoreRepository
  -> PrismaStoreRepository
  -> PostgreSQL
```

UI code must not import Prisma or `@prisma/client`.
Frequent source areas use domain aliases such as `@components/*`,
`@catalog/*`, `@admin/*`, `@database/*`, `@demo/*`, `@store/*` and
`@prisma-lib/*`.

## Contracts and validation

- `StoreSnapshot` contains products, categories, demo orders and settings.
- `StoreDatabase` describes browser-to-server operations.
- `StoreRepository` describes server-side operations.
- Request DTO types are declared centrally.
- API requests use runtime guards instead of unstructured `Reflect.get` access.
- API failures return `{ error: string }`.
- Invalid request payloads use status `400`.
- Server/repository failures use status `500`.

## Demo and fallback behavior

`src/lib/demo/mock-db.ts` provides seed and static demo data, including delivery,
promotions and checkout examples.

The React store hook has a demo snapshot fallback while database loading is
in progress or unavailable. Database-backed UI state refreshes after successful
mutations.

Loading and error states replace database-dependent storefront and admin
content. The UI exposes a manual retry action on database failure.

The admin header identifies PostgreSQL-backed demo operations instead of claiming
that the project has no backend.

## Testing

The project uses:

- Vitest unit tests.
- Storybook interaction testing through Playwright.
- ESLint.
- Strict TypeScript checking.
- Next.js production build.

Current focused coverage includes catalog formatting, admin data formatting,
database request guards, database client behavior and store loading error
messages. Storybook includes the database-backed admin header state.

## Development rules

Rules are indexed in `AGENTS.md` and implemented as focused skills under
`.agents/skills/`.

Significant future features should be defined in `specs/<feature>/spec.md`
before implementation.
