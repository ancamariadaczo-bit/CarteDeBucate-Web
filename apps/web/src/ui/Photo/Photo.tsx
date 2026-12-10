import { useState, type ReactNode } from 'react';

export type PhotoProps = {
  src?: string;
  alt: string;
  /** What shows instead when there is no src or the image fails to load. */
  fallback: ReactNode;
};

/**
 * shrink-0 keeps the circle at its full size when it sits beside a title that
 * wraps, since a flex row would otherwise squeeze it.
 */
const photoClasses = 'size-row-photo shrink-0 rounded-full object-cover';

export function Photo({ src, alt, fallback }: PhotoProps) {
  /**
   * The address that failed is kept rather than a yes or no, so a new src
   * gets its own try without an effect to reset the state.
   */
  const [failedSrc, setFailedSrc] = useState<string>();

  if (!src || src === failedSrc) return <>{fallback}</>;

  return (
    <img
      src={src}
      alt={alt}
      className={photoClasses}
      onError={() => {
        setFailedSrc(src);
      }}
    />
  );
}
