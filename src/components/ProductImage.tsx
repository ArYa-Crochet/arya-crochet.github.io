import { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className = '' }: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-cream-100 text-ink-500 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-terracotta-500/70 mb-2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="8" />
          <path d="M5.6 9.2c4.4-1.2 8.9.7 11.7 4.2" />
          <path d="M7.8 16.5c2.2-3.9 5.9-6.6 10.4-7.4" />
          <path d="M12 4v16" />
        </svg>
        <span className="text-xs font-medium text-ink-500 line-clamp-2 max-w-[180px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
