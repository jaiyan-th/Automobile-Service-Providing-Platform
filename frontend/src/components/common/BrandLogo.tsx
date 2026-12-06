import { clsx } from 'clsx';

export function BrandLogo({
  theme = 'light',
  compact = false,
}: {
  theme?: 'light' | 'dark';
  compact?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={theme === 'dark' ? '#FFFFFF' : '#056CB8'}
        />
        <path
          d="M8.5 22.5C11 16 14 14 17.5 14C20.5 14 22.2 11.5 23.5 9"
          stroke={theme === 'dark' ? '#056CB8' : '#FFFFFF'}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="8.5" cy="22.5" r="2.4" fill={theme === 'dark' ? '#056CB8' : '#FFFFFF'} />
        <circle cx="23.5" cy="9" r="2.4" fill={theme === 'dark' ? '#089949' : '#38BDF8'} />
      </svg>

      {!compact && (
        <span
          className={clsx(
            'font-heading text-[20px] font-extrabold tracking-tight',
            theme === 'dark' ? 'text-white' : 'text-[#010101]',
          )}
        >
          Road<span className={theme === 'dark' ? 'text-[#38BDF8]' : 'text-[#056CB8]'}>Connect</span>
        </span>
      )}
    </span>
  );
}
