# Tooltip

A lightweight, accessible tooltip component with configurable delay,
positioning, and full keyboard support. No external dependencies —
built with CSS Modules and React.

## When to use it

- Adding contextual hints to icon buttons or truncated text
- Anywhere you need a hover/focus reveal without a full UI library
- When accessibility and keyboard navigation matter

## Import

```ts
import { Tooltip } from './Tooltip';
```

## Usage

```tsx
<Tooltip content="Copy to clipboard" position="top">
  <button>Copy</button>
</Tooltip>
```

## Props

| Prop     | Type                                     | Default | Description                                       |
| -------- | ---------------------------------------- | ------- | ------------------------------------------------- |
| content  | `string`                                 | —       | Text to display inside the tooltip                |
| position | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` | Where the tooltip appears relative to the trigger |
| delay    | `number`                                 | `300`   | Delay in ms before the tooltip shows              |
| children | `React.ReactNode`                        | —       | The element that triggers the tooltip             |

## Accessibility

- Uses `role="tooltip"` and `aria-describedby` for screen reader support
- Visible on both hover and keyboard focus
- Dismisses on Escape key
