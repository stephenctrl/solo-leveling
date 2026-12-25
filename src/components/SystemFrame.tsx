import type { ReactNode } from 'react';

interface SystemFrameProps {
  children: ReactNode;
  className?: string;
}

export function SystemFrame({ children, className = '' }: SystemFrameProps) {
  return (
    <section
      className={`relative p-4 sm:p-5 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-system-cyan"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-system-cyan"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-system-cyan"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-system-cyan"
      />
      {children}
    </section>
  );
}
