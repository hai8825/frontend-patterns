# useLocalStorage

Syncs React state with localStorage. Supports TypeScript generics, safe JSON
serialization, and falls back gracefully if localStorage is unavailable.

## When to use it

- Persisting user preferences across sessions
- Saving form state or UI settings
- Any state that should survive a page refresh

## Import

```ts
import { useLocalStorage } from './useLocalStorage';
```

## Usage

```tsx
const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'light');

return (
  <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
    Current theme: {theme}
  </button>
);
```

## Parameters

| Parameter    | Type     | Default | Description                            |
| ------------ | -------- | ------- | -------------------------------------- |
| key          | `string` | —       | The localStorage key to read/write     |
| initialValue | `T`      | —       | Default value if key doesn't exist yet |

## Returns

| Index | Type                                         | Description                                |
| ----- | -------------------------------------------- | ------------------------------------------ |
| 0     | `T`                                          | The current stored value                   |
| 1     | `(value: T \| ((previous: T) => T)) => void` | Setter that updates state and localStorage |

Like `useState`, the setter accepts either a value or an updater function:

```tsx
const [count, setCount] = useLocalStorage('count', 0);

setCount(5);
setCount((previous) => previous + 1);
```

## Failure behavior

Reads and writes are both guarded. If `localStorage` is unavailable (private
mode, disabled storage) or the stored JSON is corrupt, the hook falls back to
`initialValue` and keeps working as plain in-memory state — it never throws.
