# Testing

## Required tests

Add tests for new behavior. Add them with the implementation, not later.

- Pure logic: `*.test.ts`.
- React behavior: `*.test.tsx`.
- Visual components: adjacent `*.stories.tsx`; add `play` scenarios for
  interactions.
- API or data transformation: focused unit tests or integration tests.

Do not test constants or framework behavior instead of the feature behavior.

## Validation

Minimum relevant checks:

```bash
npm run lint
npm run typecheck
npm run test:unit
npm run build
```

Run `npm test` for final broad validation and `npm run build-storybook` for
Storybook changes.

Use `npm run test:coverage` only as coverage information, not quality judgment.
