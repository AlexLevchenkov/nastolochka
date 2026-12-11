<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project agent rules

## Required context

Before a task, load only the skills needed for that task:

- [.agents/skills/workflow/SKILL.md](.agents/skills/workflow/SKILL.md)
- [.agents/skills/architecture/SKILL.md](.agents/skills/architecture/SKILL.md)
- [.agents/skills/components/SKILL.md](.agents/skills/components/SKILL.md)
- [.agents/skills/testing/SKILL.md](.agents/skills/testing/SKILL.md)
- [.agents/skills/database/SKILL.md](.agents/skills/database/SKILL.md)
- [.agents/skills/git/SKILL.md](.agents/skills/git/SKILL.md)
- [.agents/skills/code-quality/SKILL.md](.agents/skills/code-quality/SKILL.md)
- [.agents/skills/spec/SKILL.md](.agents/skills/spec/SKILL.md)

The complete index and loading rules are in
[.agents/skills/README.md](.agents/skills/README.md).

## Project map

- `src/app/` - Next.js routes and API handlers.
- `src/components/` - shared UI.
- `src/features/catalog/` - catalog types and views.
- `src/features/cart/` - cart.
- `src/features/admin/` - admin UI.
- `src/lib/database/` - database contracts, guards and API client.
- `src/lib/store/` - React store loading hook, static UI defaults and data types.
- `src/lib/prisma/` - server-side Prisma client.
- `src/lib/database/` - database contracts, guards, client and repository.
- `prisma/` - Prisma schema, migrations and seed.
- `specs/` - approved feature specifications and implementation briefs.
- `.storybook/` - Storybook configuration.
- `vitest.config.mts` - unit and browser test configuration.

Use domain aliases for active folders:

- `@components/*`, `@features/*`
- `@admin/*`, `@catalog/*`, `@cart/*`
- `@lib/*`, `@database/*`, `@store/*`, `@prisma-lib/*`
- `@/*` remains available for less common `src/*` paths.

## Stack

Next.js App Router, React, TypeScript strict mode, Tailwind CSS 4, PostgreSQL,
Prisma, ESLint, Vitest and Storybook.

## Non-negotiable

- Complete every approved `spec.md` requirement before finishing the task.
- Write feature specifications in English.
- Present the main planned changes in Ukrainian in chat.
- Before completion, review the full spec and verify every acceptance-criteria
  item and test-plan item against the implementation and validation results.
- Do not mark a spec item complete or describe the work as finished while any
  required implementation, test, Storybook scenario or manual check remains
  undone.
- Surface unresolved spec items explicitly and finish them or obtain approval
  to defer or revise them before completion.
- Keep database access out of components.
- Use `DATABASE_URL` for Prisma.
- Add tests for new behavior and add Storybook stories for new visual components.
- For significant work, clarify requirements before implementation.
- For significant features, create and approve `specs/<feature>/spec.md` before implementation.
- When no different task is specified, work through the root `Task.md` one item
  at a time. If the user asks to continue, inspect Git history to identify
  completed items and take the next unfinished task; do not start another item
  automatically after completing one.
- Before committing a significant update, propose a short baseline-spec update and
  wait for confirmation before changing `specs/current-state/spec.md`.
- For significant work, use a dedicated branch and keep it open by default.
- When implementation and validation are complete, ask once whether to create
  a commit and, after the commit decision, whether to push and merge.
- Do not commit, push or merge automatically after implementation unless the
  user explicitly requests those actions.
- Merge and push `main` only after an explicit merge request.
- Do not add comments except for genuinely non-obvious logic.
- Challenge vague, unsafe or unnecessarily complex proposals with a simpler
  alternative.
