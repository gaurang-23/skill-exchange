import { forwardRef } from 'react';

// Native <select> styled to match the inputs. Works in both themes.
const Select = forwardRef(function Select(
  { label, id, error, options = [], placeholder, className = '', ...props },
  ref
) {
  const selectId = id || props.name;

  return (
    <div className={className}>
      {label && (
        <label htmlFor={selectId} className="form-label">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        className={`form-control ${error ? 'border-danger focus:border-danger focus:ring-danger/25' : ''}`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${selectId}-error` : undefined}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${selectId}-error`} className="form-error">
          {error}
        </p>
      )}
    </div>
  );
});

export default Select;
