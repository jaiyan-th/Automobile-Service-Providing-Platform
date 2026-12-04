import { clsx } from 'clsx';

export function BrandLogo({
  theme = 'light',
  compact = false,
}: {
  theme?: 'light' | 'dark';
  compact?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2 select-none">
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
          rx="9"
          fill={theme === 'dark' ? '#E7FE54' : '#1F1F1F'}
        />
        <path
          d="M8.5 22.5C11 16 14 14 17.5 14C20.5 14 22.2 11.5 23.5 9"
          stroke={theme === 'dark' ? '#171717' : '#E7FE54'}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="8.5" cy="22.5" r="2.4" fill={theme === 'dark' ? '#171717' : '#FFFFFF'} />
        <circle cx="23.5" cy="9" r="2.4" fill={theme === 'dark' ? '#171717' : '#E7FE54'} />
      </svg>

      {!compact && (
        <span
          className={clsx(
            'font-heading text-[19px] font-extrabold tracking-tight',
            theme === 'dark' ? 'text-white' : 'text-[#171717]',
          )}
        >
          Road<span className={theme === 'dark' ? 'text-[#E7FE54]' : 'text-[#7C8A1B]'}>Connect</span>
        </span>
      )}
    </span>
  );
}
