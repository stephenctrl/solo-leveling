import { Shield } from 'lucide-react';
import { useState } from 'react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-dark-surface-container-high via-dark-surface-container to-dark-surface-container-lowest text-dark-primary ${className}`}
      >
        <Shield className="w-5 h-5 opacity-75" aria-hidden="true" />
        {fallbackLabel && (
          <span className="font-mono text-[11px] uppercase tracking-wider opacity-80 px-2 text-center truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
