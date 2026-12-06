import { clsx } from 'clsx';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'teal' | 'blue' | 'yellow';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-[#056CB8] text-white hover:bg-[#045694] border border-[#056CB8] shadow-sm',
  blue: 'bg-[#056CB8] text-white hover:bg-[#045694] shadow-sm',
  secondary: 'bg-[#0F172A] text-white hover:bg-[#1E293B] shadow-sm',
  teal: 'bg-[#089949] text-white hover:bg-[#067D3B] shadow-sm',
  yellow: 'bg-[#FFFFFF] text-[#056CB8] hover:bg-[#F0F7FF] border border-[#056CB8]/20 shadow-sm',
  outline:
    'border border-[#D5DCE6] bg-white text-[#0F172A] hover:bg-[#F8F9FB] hover:border-[#056CB8]',
  ghost: 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]',
  danger: 'bg-[#E42527] text-white hover:bg-[#C81E20] shadow-sm',
};

const sizeStyles: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-[6px]',
  md: 'px-4 py-2.5 text-sm rounded-[6px]',
  lg: 'px-6 py-3 text-[15px] rounded-[8px]',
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
        'inline-flex items-center justify-center gap-2 font-poppins font-semibold transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#056CB8] focus-visible:ring-offset-2',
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
