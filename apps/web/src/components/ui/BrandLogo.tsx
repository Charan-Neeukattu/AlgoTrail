import { cn } from '@/lib/cn';

export function BrandLogo({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const boxSize =
    size === 'sm' ? 'h-7 w-7 rounded-md' : size === 'lg' ? 'h-10 w-10 rounded-xl' : 'h-8 w-8 rounded-lg';

  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-[var(--accent-primary)] text-white',
        boxSize,
        className
      )}
    >
      <svg viewBox="0 0 24 24" className="h-[62%] w-[62%]" fill="none">
        <path
          d="M5 17L10.5 11.5L14.5 14L19 7"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="5" cy="17" r="2.2" fill="currentColor" />
        <circle cx="10.5" cy="11.5" r="2.2" fill="currentColor" />
        <circle cx="14.5" cy="14" r="2.2" fill="currentColor" />
        <circle cx="19" cy="7" r="2.2" fill="currentColor" />
      </svg>
    </span>
  );
}
