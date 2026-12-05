import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const SOURCES = ["/media/blog-hero-1.mp4", "/media/blog-hero-2.mp4", "/media/blog-hero-3.mp4"];

interface BlogHeroVideosProps {
  children: React.ReactNode;
}

/** Continuous audiovisual header: video 1 -> 2 -> 3 -> 1, crossfaded, muted by default. */
const BlogHeroVideos = ({ children }: BlogHeroVideosProps) => {
  const refs = useRef<(HTMLVideoElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);

  // Keep mute state in sync across all clips
  useEffect(() => {
    refs.current.forEach((v) => {
      if (v) v.muted = muted;
    });
  }, [muted]);

  const advance = useCallback((index: number) => {
    const next = (index + 1) % SOURCES.length;
    const nextVideo = refs.current[next];
    if (nextVideo) {
      nextVideo.currentTime = 0;
      void nextVideo.play().catch(() => undefined);
    }
    setActive(next);
  }, []);

  useEffect(() => {
    const first = refs.current[0];
    if (first) void first.play().catch(() => undefined);
  }, []);

  return (
    <section className="relative isolate overflow-hidden bg-navy">
      <div className="absolute inset-0 -z-10">
        {SOURCES.map((src, i) => (
          <video
            key={src}
            ref={(el) => {
              refs.current[i] = el;
            }}
            src={src}
            muted={muted}
            autoPlay={i === 0}
            playsInline
            preload={i === 0 ? "auto" : "metadata"}
            onEnded={() => advance(i)}
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              active === i ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-navy/80 via-navy/70 to-navy/90" />
      </div>

      <div className="container-narrow relative px-4 py-20 md:px-8 md:py-28">
        {children}
      </div>

      <button
        type="button"
        onClick={() => setMuted((m) => !m)}
        aria-label={muted ? "Activar som" : "Silenciar"}
        className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-black/55 md:bottom-6 md:right-8"
      >
        {muted ? <Volume2 size={14} /> : <VolumeX size={14} />}
        {muted ? "Activar som" : "Silenciar"}
      </button>
    </section>
  );
};

export default BlogHeroVideos;
