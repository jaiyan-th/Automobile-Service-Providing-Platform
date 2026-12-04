import { clsx } from 'clsx';
import type { ReactNode } from 'react';

interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'teal';
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'bg-[#F3F5F9] text-[#333333] border-[#E3E6EC]',
  success: 'bg-[#E6F6EC] text-[#089949] border-[#B7E4C7]',
  warning: 'bg-[#FFF8CC] text-[#854D0E] border-[#FDE047]',
  danger: 'bg-[#FDECEC] text-[#E42527] border-[#FAC5C5]',
  info: 'bg-[#E0EDFD] text-[#056CB8] border-[#BFDBFE]',
  teal: 'bg-[#E6F6EC] text-[#089949] border-[#B7E4C7]',
};

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 text-[11px] font-semibold',
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
