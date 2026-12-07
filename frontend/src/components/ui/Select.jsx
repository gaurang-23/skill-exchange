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
        className={`form-control ${error ? 'border-danger' : ''}`}
        aria-invalid={error ? 'true' : 'false'}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
});

export default Select;
