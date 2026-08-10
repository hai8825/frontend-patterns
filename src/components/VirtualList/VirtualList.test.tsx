import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VirtualList } from './VirtualList';

type Item = { id: number; label: string };

const makeItems = (count: number): Item[] =>
  Array.from({ length: count }, (_, i) => ({ id: i, label: `Item ${i}` }));

const renderList = (overrides: Partial<Parameters<typeof VirtualList<Item>>[0]> = {}) =>
  render(
    <VirtualList
      items={makeItems(1000)}
      itemHeight={50}
      containerHeight={200}
      renderItem={(item) => <span>{item.label}</span>}
      {...overrides}
    />,
  );

/** The scrollable viewport is the outermost element the component renders. */
const getViewport = () => screen.getByRole('list').parentElement!.parentElement!;

describe('VirtualList', () => {
  it('renders only the visible window, not the whole dataset', () => {
    renderList();

    // 200px / 50px = 4 visible rows, plus 3 overscan below (none above at top).
    expect(screen.getAllByRole('listitem')).toHaveLength(7);
    expect(screen.getByText('Item 0')).toBeInTheDocument();
    expect(screen.queryByText('Item 900')).not.toBeInTheDocument();
  });

  it('reserves full scroll height for the entire dataset', () => {
    renderList();

    const canvas = screen.getByRole('list').parentElement!;
    expect(canvas).toHaveStyle({ height: '50000px' });
  });

  it('swaps in the correct rows after scrolling', () => {
    renderList();

    fireEvent.scroll(getViewport(), { target: { scrollTop: 5000 } });

    // 5000 / 50 = row 100 at the top, minus 3 overscan.
    expect(screen.getByText('Item 100')).toBeInTheDocument();
    expect(screen.getByText('Item 97')).toBeInTheDocument();
    expect(screen.queryByText('Item 0')).not.toBeInTheDocument();
  });

  it('offsets the rendered window with a transform', () => {
    renderList();

    fireEvent.scroll(getViewport(), { target: { scrollTop: 5000 } });

    expect(screen.getByRole('list')).toHaveStyle({ transform: 'translateY(4850px)' });
  });

  it('exposes each row position within the full dataset', () => {
    renderList();

    expect(screen.getAllByRole('listitem')[0]).toHaveAttribute('aria-setsize', '1000');
    expect(screen.getAllByRole('listitem')[0]).toHaveAttribute('aria-posinset', '1');
  });

  it('does not overscan past the end of the list', () => {
    renderList({ items: makeItems(5) });

    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getByText('Item 4')).toBeInTheDocument();
  });

  it('renders nothing for an empty list', () => {
    renderList({ items: [] });

    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('degrades to an empty list when itemHeight is not positive', () => {
    renderList({ itemHeight: 0 });

    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('respects a custom overscan', () => {
    renderList({ overscan: 0 });

    // 4 fully visible rows, no padding above or below.
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
  });
});
