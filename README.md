# frontend-patterns

Handbuilt React hooks and components in TypeScript — no UI libraries, no
virtualization library, no data-fetching library. Every primitive is
implemented from scratch and tested by behavior.

[![CI](https://github.com/hai8825/frontend-patterns/actions/workflows/ci.yml/badge.svg)](https://github.com/hai8825/frontend-patterns/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

**[Live demo →](https://frontend-patterns.vercel.app)** — all five utilities on one page.

![The demo page — useDebounce, useFetch, useLocalStorage, Tooltip, and VirtualList, each in its own section](docs/screenshot.png)

---

## Why I built this

Most React work reaches for a library the moment something gets non-trivial —
`react-window` for long lists, Radix for a tooltip, SWR for fetching. That's
the right call in production, and it also means the underlying patterns quietly
stop being understood. This repo is the opposite exercise: build the five
utilities I reach for most, by hand, with the edge cases actually handled —
abort on unmount, timer cleanup, quota-exceeded storage, Escape-to-dismiss,
overscan clamping.

The tradeoff is stated honestly: **in production I'd reach for the library.**
Here the goal is demonstrating the mechanism underneath it.

---

## What's in it

| Utility           | What it solves                                                                 | Docs                                           |
| ----------------- | ------------------------------------------------------------------------------ | ---------------------------------------------- |
| `useDebounce`     | Commits only the final value in a rapid burst — search inputs, resize handlers | [docs](./src/hooks/useDebounce/README.md)      |
| `useFetch`        | Typed JSON fetching with loading/error state and abort-on-unmount              | [docs](./src/hooks/useFetch/README.md)         |
| `useLocalStorage` | `useState` that survives a refresh, degrading safely when storage throws       | [docs](./src/hooks/useLocalStorage/README.md)  |
| `Tooltip`         | Hover _and_ keyboard-focus reveal, `aria-describedby`, Escape to dismiss       | [docs](./src/components/Tooltip/README.md)     |
| `VirtualList`     | Renders only the visible window, so list size stops driving DOM size           | [docs](./src/components/VirtualList/README.md) |

---

## Architecture

Each utility is a self-contained folder — implementation, tests, and its own
README. Nothing is shared between them, so any one can be copied out on its own.

```
src/
├── hooks/
│   ├── useDebounce/       useDebounce.ts · .test.ts · README.md
│   ├── useFetch/          useFetch.ts · .test.ts · README.md
│   └── useLocalStorage/   useLocalStorage.ts · .test.ts · README.md
├── components/
│   ├── Tooltip/           .tsx · .module.css · .test.tsx · README.md
│   └── VirtualList/       .tsx · .module.css · .test.tsx · README.md
├── demo/                  Showcase app — not part of the public surface
└── index.ts               Barrel export
```

The two components follow the same shape: a small amount of derived state, no
effects where arithmetic will do, and CSS Modules for everything except values
that are genuinely dynamic.

`VirtualList` is the one with real arithmetic — it converts `scrollTop` into a
row range and offsets the whole rendered window with a single transform:

```mermaid
flowchart LR
  A[scrollTop] --> B["firstVisible = floor(scrollTop / itemHeight)"]
  B --> C["startIndex = max(0, firstVisible - overscan)"]
  A --> D["lastVisible = ceil((scrollTop + containerHeight) / itemHeight)"]
  D --> E["endIndex = min(items.length, lastVisible + overscan)"]
  C --> F["items.slice(startIndex, endIndex)"]
  E --> F
  C --> G["translateY(startIndex * itemHeight)"]
```

A full-height spacer keeps the scrollbar honest while only the sliced rows
exist in the DOM. With 5,000 rows at a 320px viewport, that's 11 nodes.

---

## Local setup

Requires Node 22+ and pnpm.

```bash
git clone https://github.com/hai8825/frontend-patterns.git
cd frontend-patterns
pnpm install
pnpm dev
```

| Command              | What it does                                           |
| -------------------- | ------------------------------------------------------ |
| `pnpm dev`           | Runs the demo app                                      |
| `pnpm test`          | Runs the test suite once                               |
| `pnpm test:watch`    | Watch mode                                             |
| `pnpm test:coverage` | Coverage over the utilities only                       |
| `pnpm verify`        | `lint && typecheck && test && build` — the commit gate |

---

## Tech stack

| Layer   | Choice                           | Why                                                                                       |
| ------- | -------------------------------- | ----------------------------------------------------------------------------------------- |
| UI      | React 19 + TypeScript strict     | `noUncheckedIndexedAccess` on — the index-access edge cases are the interesting ones here |
| Build   | Vite 6                           | Fast dev server; the demo is a plain SPA, nothing more is warranted                       |
| Tests   | Vitest 3 + React Testing Library | Behavior-level queries by role/label, never test IDs                                      |
| Styling | CSS Modules                      | Zero runtime, scoped by default, and keeps the raw CSS visible                            |
| Lint    | ESLint 9 flat config + Prettier  | Flat config is the current standard; `no-explicit-any` enforced                           |
| CI      | GitHub Actions                   | One workflow running the same `verify` gate used locally                                  |

---

## Roadmap

- `useMediaQuery` and `useIntersectionObserver` — the two most common
  remaining reaches
- Variable-height rows in `VirtualList` (measurement cache + binary search)
- Collision-aware tooltip positioning, so `position` becomes a preference
  rather than an instruction

---

Built by [Hristo Ivanov](https://github.com/hai8825).
