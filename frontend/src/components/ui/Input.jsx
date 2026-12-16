import { useId } from 'react';
import './Input.css';

export function Input({
  label,
  id,
  error,
  helperText,
  required = false,
  as = 'input',
  className = '',
  children,
  ...props
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const errorId = error ? `${fieldId}-error` : undefined;
  const helperId = helperText ? `${fieldId}-helper` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

  const Tag = as;
  const baseClass =
    as === 'select' ? 'ui-select' : as === 'textarea' ? 'ui-textarea' : 'ui-input';
  const controlClasses = [baseClass, error ? 'ui-input--error' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="ui-field">
      {label && (
        <label htmlFor={fieldId} className="ui-field__label">
          {label}
          {required && (
            <span className="ui-field__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <Tag
        id={fieldId}
        className={controlClasses}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      >
        {children}
      </Tag>
      {helperText && !error && (
        <span id={helperId} className="ui-field__hint">
          {helperText}
        </span>
      )}
      {error && (
        <span id={errorId} className="ui-field__error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
