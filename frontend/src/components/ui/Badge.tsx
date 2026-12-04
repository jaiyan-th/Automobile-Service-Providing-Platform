import { clsx } from 'clsx';
import type { ReactNode } from 'react';

interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'teal';
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'bg-[#F7F8F5] text-[#282828] border-[#E3E3E3]',
  success: 'bg-[#F6F8EA] text-[#4E5A0C] border-[#D9E29D]',
  warning: 'bg-[#E7FE54]/50 text-[#171717] border-[#7C8A1B]/30',
  danger: 'bg-red-50 text-red-700 border-red-200',
  info: 'bg-[#1F1F1F] text-[#E7FE54] border-[#1F1F1F]',
  teal: 'bg-[#F6F8EA] text-[#7C8A1B] border-[#D9E29D]',
};

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
