import { clsx } from 'clsx';
import type { ReactNode } from 'react';

interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'teal';
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'bg-[#F8F9FB] text-[#475569] border-[#E3E6EC]',
  success: 'bg-[#ECFDF3] text-[#089949] border-[#BBF7D0]',
  warning: 'bg-[#FEF9C3] text-[#854D0E] border-[#FDE047]',
  danger: 'bg-[#FDECEC] text-[#E42527] border-[#FAC5C5]',
  info: 'bg-[#EBF5FF] text-[#056CB8] border-[#BFDBFE]',
  teal: 'bg-[#ECFDF3] text-[#089949] border-[#BBF7D0]',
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
