import { useState } from 'react';
import { Layers } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  title,
  className = '',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0e101d] via-[#131528] to-[#08090f] text-zinc-400 p-6 text-center ${className}`}
      >
        <Layers className="w-8 h-8 text-violet-400/70 mb-2" />
        <span className="font-display text-sm font-medium text-zinc-200 line-clamp-1">
          {title || alt}
        </span>
        <span className="text-xs text-zinc-500 mt-1">YUGNOVA Digital Preview</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
