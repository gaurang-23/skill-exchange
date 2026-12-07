import { forwardRef } from 'react';

// Text input with label and error message. forwardRef lets it work with React Hook Form.
const Input = forwardRef(function Input({ label, id, error, hint, className = '', ...props }, ref) {
  const inputId = id || props.name;

  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`form-control ${error ? 'border-danger focus:border-danger focus:ring-danger/25' : ''}`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...props}
      />
      {hint && !error && <p className="mt-1 text-sm text-muted">{hint}</p>}
      {error && (
        <p id={`${inputId}-error`} className="form-error">
          {error}
        </p>
      )}
    </div>
  );
});

export default Input;
