# Git workflow

## Branches

Before any significant change:

1. Create a dedicated branch.
2. Implement and validate the change on that branch.
3. Commit focused changes on the feature branch.
4. Keep the feature branch open until the user explicitly requests merge or close.
5. Push the feature branch when the user asks to publish progress or finish work.
6. Merge into `main` only after an explicit merge request.
7. Push `main` only when the merge is explicitly requested and completed.

Small fixes affecting 1-2 files may stay on the current branch.

## Commits

- Keep commits focused.
- Do not include `.env` or credentials.
- Do not amend an existing commit unless explicitly requested.
- Inspect the staged diff before committing.
- Never use destructive reset, checkout or broad deletion as a workaround.
- Preserve unrelated working-tree changes.
- Add this trailer to commits:
  `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>`

## Completion

- When implementation and validation are complete, ask whether to create a commit.
- Ask separately about pushing and merging; do not perform GitHub publication or
  merge actions without an explicit request.
- Never force-push.
- Resolve merge conflicts without discarding unrelated work.
- Verify the active branch and working-tree status.
- Do not switch branches, merge branches or push `main` at the end of a normal cycle
  unless the user explicitly requests it.
