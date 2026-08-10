# useFetch

A generic, typed data fetching hook with built-in loading, error, and abort
handling. Supports TypeScript generics for full type safety on the response.

## When to use it

- Fetching data from REST endpoints in React components
- When you need consistent loading and error state across multiple fetches
- When you want automatic cleanup on component unmount via AbortController

## Import

```ts
import { useFetch } from './useFetch';
```

## Usage

```tsx
interface User {
  id: number;
  name: string;
}

const { data, loading, error } = useFetch<User[]>('https://api.example.com/users');

if (loading) return <p>Loading...</p>;
if (error) return <p>Error: {error}</p>;
return (
  <ul>
    {data?.map((u) => (
      <li key={u.id}>{u.name}</li>
    ))}
  </ul>
);
```

## Parameters

| Parameter | Type     | Default | Description           |
| --------- | -------- | ------- | --------------------- |
| url       | `string` | —       | The endpoint to fetch |

## Returns

| Property | Type             | Description                         |
| -------- | ---------------- | ----------------------------------- |
| data     | `T \| null`      | The resolved response data          |
| loading  | `boolean`        | True while the request is in flight |
| error    | `string \| null` | Error message if the request failed |
