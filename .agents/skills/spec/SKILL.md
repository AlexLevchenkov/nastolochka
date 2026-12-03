# Spec-Driven Development

Use this skill for significant features or changes that need a written definition.

## Process

1. Clarify the request until behavior, exclusions and acceptance criteria are sufficient.
2. Check the relevant code and existing patterns.
3. Create a specification in `specs/<feature>/spec.md`.
   Write the specification in English. Summarize its main points in Ukrainian
   in chat.
   Include the standard Test plan and Edge cases and errors sections.
4. Present the specification for approval before implementation.
5. Split approved work into independently testable tasks.
6. Implement against acceptance criteria.
7. Add tests with implementation.
8. Review the diff and verify the acceptance criteria.
9. Before completion, compare every acceptance-criteria item and every test-plan
   item with the implementation and validation results.
10. Do not mark the feature complete or mark spec items checked while required
    work remains undone; surface blockers or obtain explicit approval to defer.

## Baseline synchronization

When a significant update is ready to commit:

1. First propose updating `specs/current-state/spec.md`.
2. Describe briefly what in the baseline will change.
3. Ask for confirmation before editing the baseline.
4. After confirmation, update only the sections affected by the implementation.
5. Commit the implementation and baseline spec together.
6. Merge and push only after the explicit request to merge and push.

Do not update the baseline as a decorative or speculative action. For small fixes,
1-2 file changes or work that does not alter the documented project state, omit
the proposal.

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
