# VirtualList

A performant virtual list component that only renders items currently visible
in the viewport. Keeps scroll performance smooth regardless of list size by
avoiding unnecessary DOM nodes.

## When to use it

- Rendering lists with hundreds or thousands of items
- When scroll performance is noticeably slow with a full list render
- Tables, feeds, or any repeating UI with a large dataset

## Import

```ts
import { VirtualList } from './VirtualList';
```

## Usage

```tsx
const items = Array.from({ length: 10000 }, (_, i) => ({ id: i, label: `Item ${i}` }))

<VirtualList
  items={items}
  itemHeight={48}
  containerHeight={400}
  renderItem={(item) => (
    <div key={item.id}>{item.label}</div>
  )}
/>
```

## Props

| Prop            | Type                           | Default | Description                                              |
| --------------- | ------------------------------ | ------- | -------------------------------------------------------- |
| items           | `T[]`                          | —       | The full array of items to virtualize                    |
| itemHeight      | `number`                       | —       | Fixed height of each item in pixels                      |
| containerHeight | `number`                       | —       | Height of the scrollable container in pixels             |
| renderItem      | `(item: T) => React.ReactNode` | —       | Render function for each visible item                    |
| overscan        | `number`                       | `3`     | Number of extra items to render above/below the viewport |

## Performance Notes

- Uses a fixed item height model for simplicity and predictability
- Overscan prevents blank flashes during fast scrolling
- No external dependencies — uses native scroll events and CSS transforms
