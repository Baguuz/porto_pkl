"use client";

import Image from "next/image";
import { useState, useEffect } from "react";

export function ImageWithFallback({ 
  src, 
  alt, 
  fallback = "/vercel.svg",
  className,
  fill,
  width,
  height,
  ...props 
}: {
  src?: string | null;
  alt: string;
  fallback?: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  [key: string]: any;
}) {
  // Initialize with exact src prop to match server-side render (avoid hydration mismatch)
  const [imgSrc, setImgSrc] = useState<string | null>(src || null);
  const [hasError, setHasError] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Mark as mounted after hydration
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Update src when prop changes
  useEffect(() => {
    if (src !== imgSrc) {
      setImgSrc(src || null);
      setHasError(false);
    }
  }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleError = () => {
    if (!hasError && fallback && imgSrc && imgSrc !== fallback) {
      setHasError(true);
      setImgSrc(fallback);
    } else if (!hasError) {
      // If no fallback and error, just mark as error (will hide image)
      setHasError(true);
    }
  };

  // During SSR and before mount, use src directly (no state changes)
  const displaySrc = isMounted ? imgSrc : (src || null);
  
  // Don't render if no valid src
  if (!displaySrc || displaySrc === '' || (hasError && !fallback)) {
    return null;
  }

  // Check if src is external URL
  const isExternalUrl = displaySrc.startsWith('http://') || displaySrc.startsWith('https://');
  
  // For external URLs, always use regular img tag
  // If using Next.js Image with fill and internal URL
  if (fill && !isExternalUrl) {
    return (
      <Image
        src={displaySrc}
        alt={alt}
        fill
        className={className}
        onError={handleError}
        {...props}
      />
    );
  }

  // Regular img tag for all cases (especially external URLs)
  // Use suppressHydrationWarning to avoid hydration mismatch for dynamic src
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={displaySrc}
      alt={alt}
      className={className}
      suppressHydrationWarning
      onError={(e) => {
        // Only log if it's not a CORS issue or network error (which are expected for some external URLs)
        const target = e.target as HTMLImageElement;
        if (process.env.NODE_ENV === 'development' && target.naturalWidth === 0) {
          console.warn('[ImageWithFallback] Image failed to load:', displaySrc);
        }
        handleError();
      }}
      onLoad={() => {
        // Success - image loaded
        setHasError(false);
      }}
      {...props}
    />
  );
}

