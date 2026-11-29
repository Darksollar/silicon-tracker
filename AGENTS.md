# Project Guidance

## Project
- Use the repository's code, documentation, and configuration as the source of truth for project structure and requirements.
- Read only the documentation relevant to the current task.

## Architecture and Development
- Respect existing architectural boundaries, public interfaces, and repository conventions.
- Preserve functionality outside the requested scope and avoid unrelated changes.
- Prefer maintainable solutions and avoid unnecessary dependencies, abstractions, or complexity.
- Fix root causes rather than masking defects with workarounds.

## Verification
- Use the repository's established build, test, lint, and type-check commands as applicable.
- Validate affected behavior with checks proportionate to the change.
- For user-facing changes, verify the actual experience when practical.
- Report verification failures, limitations, and checks not performed. Never claim unverified success.

## Execution
- Complete authorized tasks through implementation, verification, and correction of discovered defects.
- Resolve routine, reversible implementation decisions independently.
- Use subagents when independent work benefits materially from parallel execution.
- Continue independent work while subagents run; when dependent on their results, wait efficiently instead of repeatedly polling.
- Stop temporary processes and remove temporary files created for the task when no longer needed.

## Boundaries
- Preserve existing user changes; do not revert or overwrite unrelated work.
- Never expose secrets or credentials.
- Local builds, tests, and reversible changes within task scope do not require repeated confirmation.
- Obtain authorization before destructive operations, production deployments, or material scope expansion.
