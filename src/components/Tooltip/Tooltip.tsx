import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import styles from './Tooltip.module.css';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

export type TooltipProps = {
  /** Text shown inside the tooltip. */
  content: string;
  /** Where the tooltip sits relative to its trigger. */
  position?: TooltipPosition;
  /** Delay in ms before the tooltip appears. Hiding is always immediate. */
  delay?: number;
  /** The element that triggers the tooltip. */
  children: ReactNode;
};

/**
 * An accessible tooltip that reveals on hover and keyboard focus.
 *
 * The description is wired to the trigger with `aria-describedby`, so screen
 * readers announce it on focus. Escape dismisses it while focus stays put,
 * per the WAI-ARIA tooltip pattern.
 */
export const Tooltip = ({ content, position = 'top', delay = 300, children }: TooltipProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const tooltipId = useId();
  const showTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPendingShow = useCallback(() => {
    if (showTimeoutRef.current !== null) {
      clearTimeout(showTimeoutRef.current);
      showTimeoutRef.current = null;
    }
  }, []);

  const show = useCallback(() => {
    clearPendingShow();
    showTimeoutRef.current = setTimeout(() => setIsOpen(true), delay);
  }, [clearPendingShow, delay]);

  const hide = useCallback(() => {
    // Cancel a scheduled show too, or a quick hover-out still pops the tooltip.
    clearPendingShow();
    setIsOpen(false);
  }, [clearPendingShow]);

  // A pending timer must not fire after unmount.
  useEffect(() => clearPendingShow, [clearPendingShow]);

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Escape') hide();
  };

  // Associate the description with the trigger itself, not the wrapper, so
  // assistive tech reads it against the focusable element.
  const trigger = isValidElement<{ 'aria-describedby'?: string }>(children)
    ? cloneElement(children, { 'aria-describedby': isOpen ? tooltipId : undefined })
    : children;

  return (
    <span
      className={styles.wrapper}
      onMouseEnter={show}
      onMouseLeave={hide}
      // React's onFocus/onBlur bubble, so focus on the trigger reaches us here.
      onFocus={show}
      onBlur={hide}
      onKeyDown={handleKeyDown}
    >
      {trigger}
      {isOpen && (
        <span id={tooltipId} role="tooltip" className={`${styles.tooltip} ${styles[position]}`}>
          {content}
        </span>
      )}
    </span>
  );
};
