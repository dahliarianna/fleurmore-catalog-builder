import { useEffect, useRef, useState } from "react";
import { X, ZoomIn } from "lucide-react";

/** Product image with hover-to-magnify on desktop and click-to-open a zoomable lightbox. */
export function ZoomImage({ src, alt }: { src: string; alt: string }) {
  const [lightbox, setLightbox] = useState(false);
  const [hover, setHover] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const ref = useRef<HTMLDivElement>(null);

  return (
    <>
      <div
        ref={ref}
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
          className="w-full h-full object-cover transition-transform duration-200"
          style={hover ? { transform: "scale(2)", transformOrigin: `${pos.x}% ${pos.y}%` } : undefined}
        />
        <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 bg-background/90 backdrop-blur px-3 py-1.5 text-[10px] tracking-widest uppercase pointer-events-none">
          <ZoomIn className="w-3 h-3" /> Zoom
        </span>
      </div>
      {lightbox && <Lightbox src={src} alt={alt} onClose={() => setLightbox(false)} />}
    </>
  );
}

function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const [scale, setScale] = useState(1.6);
  const [pos, setPos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[80] bg-foreground/90 backdrop-blur-sm flex items-center justify-center">
      <button onClick={onClose} className="absolute top-6 right-6 text-background z-10" aria-label="Close zoom">
        <X className="w-6 h-6" />
      </button>
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 bg-background px-4 py-2">
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Zoom</span>
        <input
          type="range"
          min={1}
          max={4}
          step={0.1}
          value={scale}
          onChange={(e) => setScale(parseFloat(e.target.value))}
          className="w-40 accent-bordeaux"
        />
        <span className="text-xs tabular-nums">{scale.toFixed(1)}x</span>
      </div>
      <div
        className="w-full h-full overflow-hidden cursor-move"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
      >
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-contain select-none"
          style={{ transform: `scale(${scale})`, transformOrigin: `${pos.x}% ${pos.y}%` }}
          draggable={false}
        />
      </div>
    </div>
  );
}
