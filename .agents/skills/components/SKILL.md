# Components

## Creation

When creating a new visual component:

- Place it in the appropriate feature folder or `src/components/`.
- Keep props explicit and typed.
- Make one component responsible for one UI concern.
- Reuse existing patterns, tokens and helpers.
- Add a nearby `*.stories.tsx` when practical.
- Add interaction tests or unit tests for meaningful behavior.

## Behavior

- Do not hide required state or side effects.
- Preserve existing keyboard, loading and error behavior.
- Use clear Ukrainian user-facing text.
- Do not put server/database access inside client components.
- Show user-facing errors when mutations fail.

## State

- Keep cart state separate from database state.
- Refresh persisted database data after successful mutations.
- Do not silently fall back after an operation error.
