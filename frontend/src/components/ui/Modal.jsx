import { useEffect, useId, useRef, useState } from 'react';
import { Button } from './Button';
import './Modal.css';

const PANEL_CLOSE_DURATION = 200;

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  className = '',
  returnFocusRef,
  originRef,
  presentation,
}) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const returnTargetRef = useRef(null);
  const [isMounted, setIsMounted] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);
  const [originStyle, setOriginStyle] = useState({});
  const isOriginPanel = presentation === 'origin-panel';

  useEffect(() => {
    if (!isOpen) {
      if (!isMounted) return undefined;
      setIsVisible(false);
      const closeTimer = window.setTimeout(() => {
        setIsMounted(false);
        const returnTarget = returnTargetRef.current;
        if (returnTarget?.isConnected) returnTarget.focus();
      }, isOriginPanel ? PANEL_CLOSE_DURATION : 0);
      return () => window.clearTimeout(closeTimer);
    }

    if (!isMounted) {
      setIsMounted(true);
      return undefined;
    }

    returnTargetRef.current = returnFocusRef?.current || document.activeElement;
    if (isOriginPanel && originRef?.current && dialogRef.current) {
      const source = originRef.current.getBoundingClientRect();
      const panel = dialogRef.current;
      const panelStyle = window.getComputedStyle(panel);
      const panelLeft =
        window.innerWidth -
        Number.parseFloat(panelStyle.right) -
        Number.parseFloat(panelStyle.width);
      const panelTop = Number.parseFloat(panelStyle.top);
      setOriginStyle({
        '--panel-origin-x': `${source.right - panelLeft}px`,
        '--panel-origin-y': `${source.top - panelTop}px`,
      });
    } else {
      setOriginStyle({});
    }

    const frame = window.requestAnimationFrame(() => setIsVisible(true));
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, isMounted, isOriginPanel, originRef, returnFocusRef]);

  useEffect(() => {
    if (!isOpen || !isMounted) return undefined;
    const dialog = dialogRef.current;
    const initialFocus =
      dialog?.querySelector('[data-modal-initial-focus]') ||
      dialog?.querySelector('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)');
    (initialFocus || dialog)?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialog) {
        const focusable = Array.from(
          dialog.querySelectorAll(
            'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((element) => !element.hasAttribute('hidden'));
        if (focusable.length === 0) {
          event.preventDefault();
          dialog.focus();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isMounted, onClose]);

  if (!isMounted) return null;

  const backdropClass = [
    'ui-modal-backdrop',
    isOriginPanel ? 'ui-modal-backdrop--origin-panel' : '',
    isVisible ? 'is-visible' : '',
    !isOpen ? 'is-closing' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const dialogClass = [
    'ui-modal',
    className,
    isOriginPanel ? 'ui-modal--origin-panel' : '',
    isVisible ? 'is-visible' : '',
    !isOpen ? 'is-closing' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={backdropClass}
      onClick={(event) => {
        if (isOpen && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className={dialogClass}
        style={originStyle}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="ui-modal__header">
          <h2 id={titleId} className="ui-modal__title">
            {title}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="ui-modal__close"
            aria-label={`Close ${title}`}
          >
            <span aria-hidden="true">×</span>
          </Button>
        </div>
        <div className="ui-modal__body">{children}</div>
        {footer && <div className="ui-modal__footer">{footer}</div>}
      </div>
    </div>
  );
}
