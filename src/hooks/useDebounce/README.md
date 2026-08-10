# useDebounce

Delays updating a value until a specified time has passed since the last change.
Prevents unnecessary re-renders and API calls when a value changes rapidly.

## When to use it

- Search inputs that trigger API calls
- Form validation that runs on every keystroke
- Window resize or scroll event handlers
- Any value that changes frequently but only needs to act on the final result

## Import

```ts
import { useDebounce } from './useDebounce';
```

## Usage

```tsx
const [query, setQuery] = useState('');
const debouncedQuery = useDebounce(query, 300);

useEffect(() => {
  if (debouncedQuery) fetchResults(debouncedQuery);
}, [debouncedQuery]);
```

## Parameters

| Parameter | Type     | Default | Description           |
| --------- | -------- | ------- | --------------------- |
| value     | `T`      | —       | The value to debounce |
| delay     | `number` | —       | Delay in milliseconds |

## Returns

| Type | Description                         |
| ---- | ----------------------------------- |
| `T`  | The debounced value after the delay |
