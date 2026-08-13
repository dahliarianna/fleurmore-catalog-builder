import { useCallback, useEffect, useRef, useState } from "react";
import { X, ZoomIn, Minus, Plus, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";

const MIN_SCALE = 1;
const MAX_SCALE = 5;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Product image with hover-to-magnify on desktop and tap/click to open a
 * pinch-zoomable, pannable full-screen viewer (mobile-first gestures).
 */
export function ZoomImage({
  src,
  alt,
  gallery,
  index = 0,
  onIndexChange,
}: {
  src: string;
  alt: string;
  gallery?: string[];
  index?: number;
  onIndexChange?: (i: number) => void;
}) {
  const [lightbox, setLightbox] = useState(false);
  const [hover, setHover] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 });

  const images = gallery && gallery.length > 0 ? gallery : [src];
  const startIndex = gallery && gallery.length > 0 ? index : 0;

  return (
    <>
      <div
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onClick={() => setLightbox(true)}
        className="relative w-full h-full cursor-zoom-in overflow-hidden"
      >
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover transition-transform duration-200 md:[&]:will-change-transform"
          style={hover ? { transform: "scale(2)", transformOrigin: `${pos.x}% ${pos.y}%` } : undefined}
        />
        <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 bg-background/90 backdrop-blur px-3 py-1.5 text-[10px] tracking-widest uppercase pointer-events-none">
          <ZoomIn className="w-3 h-3" />
          <span className="hidden md:inline">Zoom</span>
          <span className="md:hidden">Tap to zoom</span>
        </span>
      </div>
      {lightbox && (
        <Lightbox
          images={images}
          startIndex={startIndex}
          alt={alt}
          onIndexChange={onIndexChange}
          onClose={() => setLightbox(false)}
        />
      )}
    </>
  );
}

function Lightbox({
  images,
  startIndex,
  alt,
  onIndexChange,
  onClose,
}: {
  images: string[];
  startIndex: number;
  alt: string;
  onIndexChange?: (i: number) => void;
  onClose: () => void;
}) {
  const [i, setI] = useState(startIndex);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // live gesture state (refs so listeners never see stale values)
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    startDist: number;
    startScale: number;
    startOffset: { x: number; y: number };
    anchor: { x: number; y: number };
    panStart: { x: number; y: number };
    moved: boolean;
    startTime: number;
  } | null>(null);
  const lastTap = useRef(0);
  const state = useRef({ scale: 1, offset: { x: 0, y: 0 } });
  state.current = { scale, offset };

  const setIndex = useCallback(
    (next: number) => {
      const n = ((next % images.length) + images.length) % images.length;
      setI(n);
      setScale(1);
      setOffset({ x: 0, y: 0 });
      onIndexChange?.(n);
    },
    [images.length, onIndexChange],
  );

  /** Clamp pan so the scaled image can never be dragged off screen. */
  const clampOffset = useCallback((o: { x: number; y: number }, s: number) => {
    const el = containerRef.current;
    if (!el) return o;
    const r = el.getBoundingClientRect();
    const maxX = (r.width * (s - 1)) / 2;
    const maxY = (r.height * (s - 1)) / 2;
    return { x: clamp(o.x, -maxX, maxX), y: clamp(o.y, -maxY, maxY) };
  }, []);

  /** Zoom to `next` keeping the client point (cx, cy) visually fixed. */
  const zoomTo = useCallback(
    (next: number, cx: number, cy: number, base?: { scale: number; offset: { x: number; y: number } }) => {
      const el = containerRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const from = base ?? state.current;
      const s = clamp(next, MIN_SCALE, MAX_SCALE);
      // point relative to container center
      const px = cx - r.left - r.width / 2;
      const py = cy - r.top - r.height / 2;
      const k = s / from.scale;
      const o = { x: px - (px - from.offset.x) * k, y: py - (py - from.offset.y) * k };
      setScale(s);
      setOffset(s === MIN_SCALE ? { x: 0, y: 0 } : clampOffset(o, s));
    },
    [clampOffset],
  );

  const reset = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const zoomButton = (dir: 1 | -1) => {
    const el = containerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    zoomTo(state.current.scale * (dir === 1 ? 1.5 : 1 / 1.5), r.left + r.width / 2, r.top + r.height / 2);
  };

  // Escape / arrows
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && images.length > 1) setIndex(i + 1);
      if (e.key === "ArrowLeft" && images.length > 1) setIndex(i - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, setIndex, i, images.length]);

  // wheel zoom (non-passive so preventDefault works)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      zoomTo(state.current.scale * Math.exp(-dy * 0.0018), e.clientX, e.clientY);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomTo]);

  // lock page scroll behind the viewer
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    Math.hypot(a.x - b.x, a.y - b.y);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    if (pts.length === 2) {
      gesture.current = {
        startDist: dist(pts[0], pts[1]),
        startScale: state.current.scale,
        startOffset: state.current.offset,
        anchor: { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 },
        panStart: { x: 0, y: 0 },
        moved: true,
        startTime: Date.now(),
      };
    } else if (pts.length === 1) {
      gesture.current = {
        startDist: 0,
        startScale: state.current.scale,
        startOffset: state.current.offset,
        anchor: { x: e.clientX, y: e.clientY },
        panStart: { x: e.clientX, y: e.clientY },
        moved: false,
        startTime: Date.now(),
      };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;
    const pts = [...pointers.current.values()];

    if (pts.length >= 2 && g.startDist > 0) {
      const d = dist(pts[0], pts[1]);
      zoomTo((d / g.startDist) * g.startScale, g.anchor.x, g.anchor.y, {
        scale: g.startScale,
        offset: g.startOffset,
      });
      return;
    }

    const dx = e.clientX - g.panStart.x;
    const dy = e.clientY - g.panStart.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) g.moved = true;

    if (state.current.scale > MIN_SCALE) {
      setOffset(clampOffset({ x: g.startOffset.x + dx, y: g.startOffset.y + dy }, state.current.scale));
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current;
    const start = g?.panStart;
    pointers.current.delete(e.pointerId);

    if (pointers.current.size === 0 && g) {
      const dx = start ? e.clientX - start.x : 0;
      const dy = start ? e.clientY - start.y : 0;
      const quick = Date.now() - g.startTime < 400;

      if (state.current.scale <= MIN_SCALE && g.startDist === 0) {
        // swipe between photos
        if (quick && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) && images.length > 1) {
          setIndex(i + (dx < 0 ? 1 : -1));
          gesture.current = null;
          return;
        }
        // swipe down to close
        if (quick && dy > 90 && Math.abs(dy) > Math.abs(dx)) {
          onClose();
          return;
        }
      }

      if (!g.moved && g.startDist === 0) {
        const now = Date.now();
        if (now - lastTap.current < 300) {
          lastTap.current = 0;
          if (state.current.scale > MIN_SCALE) reset();
          else zoomTo(2.5, e.clientX, e.clientY);
        } else {
          lastTap.current = now;
        }
      }
      gesture.current = null;
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-foreground/95 backdrop-blur-sm flex items-center justify-center overscroll-none">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 w-11 h-11 grid place-items-center rounded-full bg-background/90 backdrop-blur"
        aria-label="Close zoom"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        ref={containerRef}
        className="w-full h-full overflow-hidden touch-none select-none flex items-center justify-center"
        style={{ cursor: scale > 1 ? "grab" : "zoom-in" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={(e) => {
          if (state.current.scale > MIN_SCALE) reset();
          else zoomTo(2.5, e.clientX, e.clientY);
        }}
      >
        <img
          src={images[i]}
          alt={alt}
          className="max-w-full max-h-full object-contain"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transition: gesture.current ? "none" : "transform 180ms ease-out",
          }}
          draggable={false}
        />
      </div>

      {images.length > 1 && (
        <>
          <button
            onClick={() => setIndex(i - 1)}
            aria-label="Previous image"
            className="hidden md:grid absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 place-items-center rounded-full bg-background/90 backdrop-blur"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIndex(i + 1)}
            aria-label="Next image"
            className="hidden md:grid absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 place-items-center rounded-full bg-background/90 backdrop-blur"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <span className="absolute top-5 left-1/2 -translate-x-1/2 rounded-full bg-background/90 backdrop-blur px-3 py-1 text-[10px] tabular-nums tracking-widest">
            {i + 1}/{images.length}
          </span>
        </>
      )}

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 bg-background px-2 py-1.5 rounded-full">
        <button onClick={() => zoomButton(-1)} aria-label="Zoom out" className="w-9 h-9 grid place-items-center rounded-full hover:bg-muted disabled:opacity-40" disabled={scale <= MIN_SCALE}>
          <Minus className="w-4 h-4" />
        </button>
        <span className="text-xs tabular-nums w-10 text-center">{scale.toFixed(1)}x</span>
        <button onClick={() => zoomButton(1)} aria-label="Zoom in" className="w-9 h-9 grid place-items-center rounded-full hover:bg-muted disabled:opacity-40" disabled={scale >= MAX_SCALE}>
          <Plus className="w-4 h-4" />
        </button>
        <button onClick={reset} aria-label="Reset zoom" className="w-9 h-9 grid place-items-center rounded-full hover:bg-muted">
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <p className="md:hidden absolute bottom-20 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-widest text-background/70 pointer-events-none">
        Pinch or double-tap to zoom{images.length > 1 ? " · swipe to browse" : ""}
      </p>
    </div>
  );
}
