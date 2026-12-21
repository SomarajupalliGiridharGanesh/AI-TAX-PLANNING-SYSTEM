import React from 'react';
import { HairlineLoader } from './HairlineLoader';

export type ButtonVariant = 'primary' | 'emerald' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#0B1F3A] text-white hover:bg-[#122D52] active:bg-[#071529] border border-transparent shadow-sm',
  emerald:
    'bg-[#059669] text-white hover:bg-[#047857] active:bg-[#065F46] border border-transparent shadow-sm',
  secondary:
    'bg-[#EFECE6] text-[#0B1F3A] hover:bg-[#E5E0D8] active:bg-[#DBD5CC] border border-transparent',
  outline:
    'bg-white text-[#0B1F3A] hover:bg-[#F7F6F2] active:bg-[#EFECE6] border border-[#D4D8DF]',
  ghost:
    'bg-transparent text-[#334155] hover:bg-[#EFECE6]/70 hover:text-[#0B1F3A] border border-transparent',
  danger:
    'bg-white text-[#B91C1C] hover:bg-[#FEF2F2] border border-[#FECACA]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs font-medium rounded-lg gap-1.5',
  md: 'h-10 px-4.5 text-sm font-medium rounded-lg gap-2',
  lg: 'h-12 px-6 text-sm font-semibold rounded-lg gap-2.5',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={`workspace-action inline-flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ease-out disabled:opacity-55 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span className="hairline-button-mark" aria-hidden="true"><HairlineLoader label="" /></span>
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
}
