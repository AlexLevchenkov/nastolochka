# Prisma 7 upgrade

Status: Approved

## Goal

Upgrade the project from Prisma 6.19.3 to the latest stable Prisma 7 release
and verify that migrations, seed, database access, tests and builds remain
compatible.

## Scope

- Upgrade `prisma` and `@prisma/client` to Prisma 7.10.1.
- Update Prisma configuration for Prisma 7.
- Verify the PostgreSQL datasource and `DATABASE_URL`.
- Regenerate Prisma Client.
- Apply or verify the existing migration set.
- Run the seed command.
- Test repository and API database paths.
- Run `npm audit` for production dependencies and address findings that do not
  require unrelated forced major upgrades.
- Run lint, typecheck, unit tests, Storybook tests, Next build and Storybook build.

## Out of scope

- Prisma 8 prerelease or release-candidate versions.
- Database schema redesign or data migration unrelated to the upgrade.
- Real auth, orders or payment features.
- Forced upgrades of unrelated packages without explicit compatibility approval.

## Current baseline

- Prisma CLI and Client: 6.19.3.
- PostgreSQL provider.
- `DATABASE_URL` in `.env`.
- Prisma config in `prisma.config.ts`.
- Prisma schema in `prisma/schema.prisma`.
- Existing migration: `20261129211059_init`.
- Seed script: `prisma/seed.ts`.
- Server client: `src/lib/prisma/client.ts`.
- Repository: `src/lib/database/prisma-store-repository.ts`.

## User scenarios

### Development

The developer can run:

- `npm run db:generate`
- `npm run db:migrate`
- `npm run db:seed`
- `npm run db:studio`

without Prisma 6-only configuration or generated-client assumptions.

### Application startup

The Next.js app creates a reusable Prisma client and reads PostgreSQL data through
the existing repository/API flow.

### Production build

The Next.js build, typecheck and test suite complete with the generated Prisma 7
client.

## Functional requirements

- Pin both Prisma packages to compatible 7.10.1 versions.
- Preserve PostgreSQL and `DATABASE_URL`.
- Preserve existing schema and migration data.
- Update Prisma client initialization only if Prisma 7 requires a changed API.
- Keep Prisma access outside UI components.
- Preserve repository and API boundaries.
- Do not commit `.env` or secrets.
- Record unrelated audit findings separately if they cannot be fixed safely.

## Data and API

- No schema change unless Prisma 7 compatibility validation requires it.
- Existing migration history must remain usable.
- Existing category, product, settings and order seed data must remain available.
- `/api/store` behavior and response shapes must remain unchanged.
- Product/category/settings CRUD must remain functional.

## Edge cases and errors

- Missing or malformed `DATABASE_URL`.
- Prisma config loading failure.
- Client generation failure.
- Migration drift or shadow database errors.
- Seed duplicate handling.
- Prisma runtime import/export incompatibility.
- Neon SSL or pooled connection incompatibility.
- Breaking dependency interaction with Next.js or Node.js.

## Acceptance criteria

- [ ] `@prisma/client` and `prisma` are both 7.10.1.
- [ ] `npm run db:generate` succeeds.
- [ ] Prisma config loads `DATABASE_URL` correctly.
- [ ] `npm run db:migrate` succeeds or reports only an expected existing migration state.
- [ ] `npm run db:seed` succeeds.
- [ ] `/api/store` returns data from PostgreSQL.
- [ ] Product/category/settings repository paths still work.
- [ ] No Prisma credential or secret is committed.
- [ ] `npm run lint` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run test:unit` passes.
- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] `npm run build-storybook` passes.
- [ ] Remaining `npm audit` findings are documented and not fixed by forced unrelated upgrades.

## Test plan

- [ ] Package and lockfile consistency.
- [ ] Prisma CLI/config generation.
- [ ] Migration status and deployed schema.
- [ ] Seed output and snapshot data.
- [ ] Prisma repository unit tests.
- [ ] `/api/store` route tests.
- [ ] Live `/api/store` smoke against Neon.
- [ ] CRUD smoke for product/category/settings.
- [ ] Unit and Storybook test suites.
- [ ] Production audit and dependency diff review.

## Validation

```bash
npm install prisma@7.10.1 @prisma/client@7.10.1 --save-exact
npm run db:generate
npm run db:migrate
npm run db:seed
npm run lint
npm run typecheck
npm run test:unit
npm test
npm run build
npm run build-storybook
npm audit
```

## Open questions

- Prisma 7.10.1 is the chosen latest stable 7 release.
- Existing migrations should be preserved and not recreated.
- Any unrelated audit resolution is conditional on compatibility.
