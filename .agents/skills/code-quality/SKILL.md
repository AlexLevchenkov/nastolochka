# Code quality

## TypeScript

- Preserve strict mode.
- Avoid `any`.
- Prefer existing domain types and guards.
- Avoid `unknown` after a guard has established the type.
- Avoid unnecessary casts.
- Add a dependency only after a manifest change or a real missing-dependency
  failure.
- Update directly related documentation when behavior or setup changes.
- Remove stale instructions that contradict the implemented behavior.
- Do not introduce secrets or credentials into source, docs or commits.

## Comments

- No comments for obvious code.
- No comments for implementation narration.
- Add comments only for genuinely non-obvious domain or compatibility logic.

## Validation

- Verify the real requirement, not a proxy.
- Test edge cases introduced by the change.
- Run the smallest relevant test before broad validation.
- Surface failures; do not use success-shaped fallbacks.

## Review

- Compare against existing patterns.
- Check hidden side effects and error states.
- Prefer a better simpler approach when it meaningfully reduces risk or complexity.
- Explain why a proposal is risky or unnecessarily complex.
