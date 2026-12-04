import { clsx } from 'clsx';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'teal' | 'blue' | 'yellow';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-[#1F1F1F] text-[#E7FE54] hover:bg-black border border-[#1F1F1F] shadow-sm',
  blue: 'bg-[#1F1F1F] text-white hover:bg-black shadow-sm',
  secondary: 'bg-[#171717] text-white hover:bg-black shadow-sm',
  teal: 'bg-[#7C8A1B] text-white hover:bg-[#667215] shadow-sm',
  yellow: 'bg-[#E7FE54] text-[#171717] hover:bg-[#dbf53b] border border-[#7C8A1B]/30 shadow-sm',
  outline:
    'border border-[#B9B9B9] bg-white text-[#171717] hover:bg-[#F6F8EA] hover:border-[#1F1F1F]',
  ghost: 'text-[#282828] hover:bg-[#F6F8EA]',
  danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] shadow-sm',
};

const sizeStyles: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-xl',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-[15px] rounded-2xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-poppins font-semibold transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F1F1F] focus-visible:ring-offset-2',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
