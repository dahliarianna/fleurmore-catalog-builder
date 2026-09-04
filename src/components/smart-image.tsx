import { useEffect, useRef, useState } from "react";
import { cdnBlurUrl, cdnImage, cdnSrcSet } from "@/lib/img";

type SmartImageProps = {
  src: string | undefined | null;
  alt: string;
  /** Approximate rendered width in CSS px; drives the CDN rendition requested. */
  width?: number;
  /** `sizes` attribute paired with the generated srcset. */
  sizes?: string;
  /** Extra classes on the <img>. */
  className?: string;
  /** Classes on the positioned wrapper (set the aspect ratio here). */
  wrapperClassName?: string;
  priority?: boolean;
  srcSetWidths?: number[];
};

/**
 * Image with a low-cost placeholder so a slot never shows a flat blank box:
 * a blurred 20px CDN rendition when available, otherwise a shimmer skeleton.
 * The real photo fades in on decode, and the wrapper reserves the space so
 * there is no layout shift.
 */
export function SmartImage({
  src,
  alt,
  width = 640,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 400px",
  className = "",
  wrapperClassName = "",
  priority = false,
  srcSetWidths,
}: SmartImageProps) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement | null>(null);
  const blur = cdnBlurUrl(src);

  // Images restored from cache fire no load event after hydration.
  useEffect(() => {
    if (ref.current?.complete) setLoaded(true);
  }, [src]);

  return (
    <div className={`relative overflow-hidden bg-muted ${wrapperClassName}`}>
      {blur ? (
        <img
          src={blur}
          alt=""
          aria-hidden
          className={`absolute inset-0 h-full w-full object-cover blur-xl scale-110 transition-opacity duration-500 ${loaded ? "opacity-0" : "opacity-100"}`}
        />
      ) : (
        <div
          aria-hidden
          className={`absolute inset-0 shimmer transition-opacity duration-500 ${loaded ? "opacity-0" : "opacity-100"}`}
        />
      )}
      {src ? (
        <img
          ref={ref}
          src={cdnImage(src, width)}
          srcSet={cdnSrcSet(src, srcSetWidths)}
          sizes={sizes}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding={priority ? "sync" : "async"}
          onLoad={() => setLoaded(true)}
          className={`relative h-full w-full object-cover transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"} ${className}`}
        />
      ) : null}
    </div>
  );
}
