import { Button } from './Button';
import './StateFeedback.css';

export function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="ui-state" role="status" aria-live="polite">
      <span className="ui-spinner" aria-hidden="true" />
      <p className="ui-state__message">{message}</p>
    </div>
  );
}

export function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <div className="ui-state">
      <h3 className="ui-state__title">{title}</h3>
      {message && <p className="ui-state__message">{message}</p>}
      {actionLabel && onAction && (
        <Button variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'Unable to load data right now.',
  onRetry,
}) {
  return (
    <div className="ui-state ui-state--error" role="alert">
      <h3 className="ui-state__title">{title}</h3>
      <p className="ui-state__message">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
