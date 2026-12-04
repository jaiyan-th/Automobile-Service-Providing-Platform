import { clsx } from 'clsx';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'teal' | 'blue' | 'yellow';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-[#F0483E] text-white hover:bg-[#D93B32] shadow-zoho-red',
  blue: 'bg-[#056CB8] text-white hover:bg-[#045796] shadow-sm',
  secondary: 'bg-[#010101] text-white hover:bg-[#222222] shadow-sm',
  teal: 'bg-[#089949] text-white hover:bg-[#077F3D] shadow-sm',
  yellow: 'bg-[#FED600] text-[#010101] hover:bg-[#F2C900] shadow-sm',
  outline:
    'border border-[#D5DCE6] bg-white text-[#010101] hover:border-[#056CB8] hover:text-[#056CB8]',
  ghost: 'text-[#333333] hover:bg-[#F3F5F9]',
  danger: 'bg-[#E42527] text-white hover:bg-[#C81E20] shadow-sm',
};

const sizeStyles: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3.5 py-1.5 text-xs rounded-[4px]',
  md: 'px-5 py-2.5 text-sm rounded-[4px]',
  lg: 'px-6 py-3 text-[15px] rounded-[4px]',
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
        'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#056CB8] focus-visible:ring-offset-2',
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
