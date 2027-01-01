import { useId } from 'react';

export function BrandLogo({ className, label }: { className?: string; label?: string }) {
  const gradId = useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#91f4fb" />
          <stop offset=".72" stopColor="#78dce5" />
          <stop offset="1" stopColor="#397c83" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${gradId})`} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M39 18c-8 1-12 6-12 14v8c0 6-3 9-9 12 6 3 9 7 9 13v8c0 8 4 13 12 14" />
        <path d="M61 18c8 1 12 6 12 14v8c0 6 3 9 9 12-6 3-9 7-9 13v8c0 8-4 13-12 14" />
      </g>
      <path d="M38 83 68 19" fill="none" stroke="#050b0c" strokeWidth="12" strokeLinecap="round" />
      <path d="M38 83 68 19" fill="none" stroke={`url(#${gradId})`} strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}
