# Git workflow

## Branches

Before any significant change:

1. Create a dedicated branch.
2. Implement and validate the change on that branch.
3. Merge it into `main`.
4. Push both `main` and the feature branch to `origin`.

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

- Never force-push.
- Resolve merge conflicts without discarding unrelated work.
- Verify the final `main` status and latest commit.
