import React, {useState} from 'react';
import {Moon} from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1C1233] via-[#130C24] to-[#26163E] p-4 text-center ${className}`}
      >
        <Moon className="h-6 w-6 text-[#C4B5FD]/70" strokeWidth={1.5} />
        <span className="line-clamp-2 text-xs text-[#D4C2FC]/80">{alt}</span>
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
      decoding="async"
    />
  );
};
