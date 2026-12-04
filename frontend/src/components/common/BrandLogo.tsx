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
          rx="6"
          fill={theme === 'dark' ? '#1E2433' : '#056CB8'}
        />
        <path
          d="M8 23C10.5 16.5 14 14 17.5 14C20.5 14 22.5 11.5 24 8.5"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="8" cy="23" r="2.5" fill="#FED600" />
        <circle cx="24" cy="8.5" r="2.5" fill="#F0483E" />
      </svg>

      {!compact && (
        <span
          className={clsx(
            'font-heading text-[19px] font-bold tracking-tight',
            theme === 'dark' ? 'text-white' : 'text-[#010101]',
          )}
        >
          Road<span className={theme === 'dark' ? 'text-[#60A5FA]' : 'text-[#056CB8]'}>Connect</span>
        </span>
      )}
    </span>
  );
}
