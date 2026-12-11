# Workflow

## Scope

- Small bug fix or change affecting 1-2 files: implement directly.
- Significant feature, migration, architecture or cross-cutting change:
  clarify requirements first, then follow the spec skill and create
  `specs/<feature>/spec.md` before implementation.
- Ask only for information that materially changes the implementation.
- Present reasonable assumptions when the ambiguity does not block progress.
- Do not invent suggestions or alternatives “for completeness.” Propose one only
  when it materially improves correctness, simplicity, safety or maintainability.

## Clarification

Before implementation, confirm:

- Intended behavior and exclusions.
- Target users or routes.
- API/data semantics.
- Acceptance criteria.
- Whether a UI behavior or design is fixed.
- Breaking-change risk.

Stop and ask instead of inventing requirements for a high-impact decision.

## During work

- Read relevant code and prior patterns before editing.
- Prefer small, complete changes.
- Preserve unrelated work and behavior.
- If a better approach or a nonsensical pattern is proposed, explain it and
  recommend the simpler safer alternative.
- Surface blockers explicitly.

## Task queue

- When the user specifies a task, do that task instead of selecting from
  `Task.md`.
- When no different task is specified, take exactly one next unfinished task
  from the root `Task.md`, following its listed order.
- For prompts such as "continue" or "keep working", inspect Git history and the
  current worktree to determine which `Task.md` items are already complete, then
  implement only the next unfinished item.
- Stop after completing one queued task. Do not start the next item until the
  user prompts again.
- If task order or completion status is unclear, ask the user before choosing.

## Completion

- Read the approved feature spec end to end and verify every acceptance criterion
  and test-plan item before finishing.
- Do not complete or claim completion while a required spec item remains undone.
- Explicitly state any item that could not be completed or must be deferred.
- Run the smallest relevant validation, then broader checks if needed.
- Review the final diff.
- State what changed and what remains.
- When everything is complete, ask whether to create a commit.
- After a commit is created, ask separately whether to push and merge.
- Do not commit, push or merge unless the user explicitly requests it.
- Do not merge or close a feature branch as an automatic end-of-cycle action.
- Before committing a significant update, offer to update
  `specs/current-state/spec.md` with a short description of planned baseline
  changes.
- Update and commit the baseline only after the user confirms it.
