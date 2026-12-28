import { useState } from 'react';
import { User } from 'lucide-react';
import type { PhotoConfig } from '../config/media';

interface PortraitFrameProps {
  photo: PhotoConfig;
  className?: string;
  aspectClassName?: string;
  priority?: boolean;
}

export function PortraitFrame({
  photo,
  className = '',
  aspectClassName = 'aspect-[4/5]',
  priority = false,
}: PortraitFrameProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#0e1a3d] via-[#1c133b] to-[#082422] ${aspectClassName} ${className}`}
    >
      {!hasError ? (
        <img
          src={photo.src}
          alt={photo.alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setHasError(true)}
          className={`h-full w-full ${photo.imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/10 text-emerald-300">
            <User className="h-8 w-8" />
          </div>
          <p className="font-display text-lg text-slate-100">{photo.name}</p>
          <p className="text-xs text-slate-400">{photo.major}</p>
        </div>
      )}

      {/* Subtle glass rim highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/15"
      />
    </div>
  );
}
