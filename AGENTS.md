# AGENTS.md — frontend-patterns

Conventions for any agent working in this repo. Copied from
`portfolio-specs/00-ROADMAP.md`; that file is the source of truth.

## Project shape

A collection of handbuilt React utilities — three hooks and two components —
each self-contained in its own folder with implementation, tests, and a README.
`src/demo/` is a showcase app, not part of the public surface.

**No UI libraries.** The whole point is that the primitives are hand-rolled.
Do not add Radix, Headless UI, react-window, TanStack Virtual, SWR, or
React Query. If a utility needs a dependency to work, that is a signal the
scope is wrong, not that the dependency is needed.

## Verify before every commit

```bash
pnpm verify
```

Runs `lint && typecheck && test && build`. A failing check blocks the commit.
A milestone is done when this exits 0 — not when the work "looks complete."

## Code conventions

- `const` + arrow functions, named exports, early returns.
- Booleans named as questions: `isLoading`, `hasError`, `canSubmit`.
- Short functions — extract when one does more than one thing.
- Brief "what + why" comments on meaningful blocks; JSDoc on every exported
  hook and component.
- Functional patterns by default; classes only where they clearly earn it.
- No `any` except at true third-party boundaries, and wrapped immediately.
- TypeScript strict with `noUncheckedIndexedAccess` — index access yields
  `T | undefined`. Prefer `.slice()`/`.map()` over raw indexing.
- CSS Modules for all component styling. Inline styles only for values that
  are genuinely dynamic (computed heights, transforms).

## Testing conventions

- Implementation first, then test the _behavior_ — query by role/label,
  never by test ID.
- Every utility carries at least 3 meaningful tests covering core behavior,
  edge cases, and cleanup.
- No skipped or `.only` tests committed.

## Git conventions

- Conventional prefixes: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`,
  `chore:`. State WHAT changed and WHY; skip the obvious.
- Atomic commits — one logical change each.
- **Never add a `Co-Authored-By: Claude` trailer or any AI attribution.**
- Do not push unless asked.

## Do not edit without cause

- `src/**/README.md` — the per-utility docs are the published API contract.
  If an implementation changes a signature, update the README in the same
  commit rather than letting them drift.
