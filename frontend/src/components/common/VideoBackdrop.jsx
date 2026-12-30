import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { usePrefersReducedMotion } from "@/hooks/useMotion";

/**
 * Cinematic looping background video container with poster fallback,
 * gradient scrim overlay, reduced-motion compliance, and error safety.
 */
export default function VideoBackdrop({
  src,
  webmSrc,
  poster,
  mobilePoster,
  overlayClassName,
  videoClassName,
  className,
  disableOnMobile = false,
  children,
}) {
  const videoRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [hasError, setHasError] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const saveData =
    typeof navigator !== "undefined" &&
    Boolean(navigator.connection?.saveData);

  const shouldRenderVideo = Boolean(
    (src || webmSrc) && !reducedMotion && !hasError && !saveData
  );
  const activePoster = mobilePoster || poster;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.readyState >= 2) {
      const frame = requestAnimationFrame(() => setIsReady(true));
      return () => cancelAnimationFrame(frame);
    }

    return undefined;
  }, [src, webmSrc]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (reducedMotion) {
      video.pause();
      return;
    }

    const playPromise = video.play?.();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Autoplay blocked by browser policy; poster and mesh remain visible
      });
    }
  }, [reducedMotion, src, webmSrc]);

  return (
    <div className={cn("relative overflow-hidden bg-mesh-navy", className)}>
      {activePoster && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center transition-opacity duration-500"
          style={{
            backgroundImage: `url(${activePoster})`,
          }}
        />
      )}

      {shouldRenderVideo && (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={activePoster}
          onLoadedData={() => setIsReady(true)}
          onCanPlay={() => setIsReady(true)}
          onError={() => setHasError(true)}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
            disableOnMobile ? "hidden sm:block" : "block",
            isReady ? "opacity-100" : "opacity-0",
            videoClassName
          )}
        >
          {webmSrc && <source src={webmSrc} type="video/webm" />}
          {src && <source src={src} type="video/mp4" />}
        </video>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-navy opacity-35"
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-b from-navy-950/70 via-navy-900/55 to-navy-950/88",
          overlayClassName
        )}
      />

      <div className="relative z-10">{children}</div>
    </div>
  );
}
