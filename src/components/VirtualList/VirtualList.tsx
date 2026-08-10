import { useState, type ReactNode, type UIEvent } from 'react';
import styles from './VirtualList.module.css';

export type VirtualListProps<T> = {
  /** The full dataset. Only the visible window is ever rendered. */
  items: T[];
  /** Fixed row height in pixels. */
  itemHeight: number;
  /** Height of the scrollable viewport in pixels. */
  containerHeight: number;
  /** Render function for a single item. */
  renderItem: (item: T) => ReactNode;
  /** Extra rows rendered above and below the viewport to hide scroll seams. */
  overscan?: number;
};

/**
 * Renders only the rows visible in the viewport, so list size stops driving
 * DOM size.
 *
 * Uses a fixed-height model: row offsets are pure arithmetic on `scrollTop`,
 * with no measurement pass. The visible window is positioned with a single
 * transform rather than one per row.
 */
export const VirtualList = <T,>({
  items,
  itemHeight,
  containerHeight,
  renderItem,
  overscan = 3,
}: VirtualListProps<T>) => {
  const [scrollTop, setScrollTop] = useState(0);

  // A non-positive row height would divide by zero — degrade to an empty list.
  const isMeasurable = itemHeight > 0;
  const totalHeight = isMeasurable ? items.length * itemHeight : 0;

  const firstVisible = isMeasurable ? Math.floor(scrollTop / itemHeight) : 0;
  const lastVisible = isMeasurable ? Math.ceil((scrollTop + containerHeight) / itemHeight) : 0;

  // Clamp to the dataset so overscan can't run past either end.
  const startIndex = Math.max(0, firstVisible - overscan);
  const endIndex = Math.min(items.length, lastVisible + overscan);

  const visibleItems = isMeasurable ? items.slice(startIndex, endIndex) : [];
  const offsetY = startIndex * itemHeight;

  // React batches these, and the work per scroll is one transform plus a
  // slice — no per-row layout, so a plain state update is cheap enough here.
  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop);
  };

  return (
    <div className={styles.viewport} style={{ height: containerHeight }} onScroll={handleScroll}>
      <div className={styles.canvas} style={{ height: totalHeight }}>
        <div
          className={styles.window}
          style={{ transform: `translateY(${offsetY}px)` }}
          role="list"
        >
          {visibleItems.map((item, index) => {
            const absoluteIndex = startIndex + index;

            return (
              <div
                key={absoluteIndex}
                role="listitem"
                // The rendered window is a slice, so tell assistive tech where
                // each row actually sits in the full dataset.
                aria-setsize={items.length}
                aria-posinset={absoluteIndex + 1}
                style={{ height: itemHeight }}
              >
                {renderItem(item)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
