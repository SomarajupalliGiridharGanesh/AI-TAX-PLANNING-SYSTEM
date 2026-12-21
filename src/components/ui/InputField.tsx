import React, { useId } from 'react';
import { AlertCircle } from 'lucide-react';
import { parseNonNegativeNumber } from '../../lib/format';

interface CurrencyFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  helperText?: string;
  error?: string;
  capHint?: string;
  placeholder?: string;
  max?: number;
  disabled?: boolean;
}

export function CurrencyField({
  label,
  value,
  onChange,
  helperText,
  error,
  capHint,
  placeholder = '0',
  max,
  disabled = false,
}: CurrencyFieldProps) {
  const id = useId();
  const displayValue = value > 0 ? value.toLocaleString('en-IN') : '';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseNonNegativeNumber(e.target.value);
    if (max !== undefined && parsed > max) {
      onChange(max);
      return;
    }
    onChange(parsed);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-[#1E293B]">
          {label}
        </label>
        {capHint && (
          <span className="text-xs text-[#64748B] whitespace-nowrap shrink-0">{capHint}</span>
        )}
      </div>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-medium text-[#64748B]"
        >
          ₹
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={displayValue}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : helperText ? `${id}-help` : undefined}
          className={`w-full h-11 rounded-lg border bg-white pl-8 pr-3.5 text-sm font-mono tabular-nums text-[#0F172A] placeholder:text-[#94A3B8] transition-colors duration-150 ${
            error
              ? 'border-[#DC2626] focus-visible:outline-[#DC2626]'
              : 'border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#0B1F3A]'
          } disabled:bg-[#F1F5F9] disabled:text-[#64748B]`}
        />
      </div>
      {error ? (
        <p id={`${id}-err`} className="flex items-center gap-1.5 text-xs text-[#B91C1C]">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={`${id}-help`} className="text-xs leading-relaxed text-[#64748B]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  rightAdornment?: React.ReactNode;
}

export function TextField({
  label,
  error,
  helperText,
  rightAdornment,
  className = '',
  id: providedId,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const id = providedId || generatedId;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#1E293B]">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : helperText ? `${id}-help` : undefined}
          className={`w-full h-11 rounded-lg border bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors duration-150 ${
            rightAdornment ? 'pr-11' : ''
          } ${
            error
              ? 'border-[#DC2626]'
              : 'border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#0B1F3A]'
          } ${className}`}
          {...props}
        />
        {rightAdornment && (
          <div className="absolute inset-y-0 right-1.5 flex items-center">{rightAdornment}</div>
        )}
      </div>
      {error ? (
        <p id={`${id}-err`} className="flex items-center gap-1.5 text-xs text-[#B91C1C]">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={`${id}-help`} className="text-xs text-[#64748B]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
