import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  // Guard against unsafe URL schemes
  const isSafeSrc =
    typeof src === 'string' &&
    (src.startsWith('data:image/png;base64,') ||
      src.startsWith('data:image/jpeg;base64,') ||
      src.startsWith('data:image/webp;base64,') ||
      src.startsWith('/src/assets/images/') ||
      src.startsWith('blob:'));

  if (failed || !isSafeSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B162C] via-[#132548] to-[#0B162C] text-[#D8B464] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="w-8 h-8 opacity-75 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide text-white/80 max-w-[180px] truncate">
          {fallbackTitle || alt}
        </span>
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
