# Spec-Driven Development

Use this skill for significant features or changes that need a written definition.

## Process

1. Clarify the request until behavior, exclusions and acceptance criteria are sufficient.
2. Check the relevant code and existing patterns.
3. Create a specification in `specs/<feature>/spec.md`.
4. Present the specification for approval before implementation.
5. Split approved work into independently testable tasks.
6. Implement against acceptance criteria.
7. Add tests with implementation.
8. Review the diff and verify the acceptance criteria.

## Specification

Use `specs/_template.md` unless an existing feature has a stronger local pattern.

Keep specs concise and include:

- Goal and scope.
- Out of scope.
- User scenarios.
- Functional requirements.
- Data/API changes.
- UI behavior.
- Edge cases and errors.
- Acceptance criteria.
- Test plan.
- Validation commands.
- Rollout or migration notes when relevant.

Do not invent requirements. Mark uncertain points as open questions before implementation.
Do not merge a spec into implementation when the request is a small fix or a 1-2 file change.
