import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface CarouselItem {
  id: string;
  title: string;
  media_url: string;
  alt_text: string | null;
  category: string;
}

interface Props {
  items: CarouselItem[];
  onSelect: (id: string) => void;
}

const categoryLabels: Record<string, string> = {
  event: "Evento",
  olympiads: "Olimpíadas",
  training: "Formação",
  partnerships: "Parcerias",
};

const AUTOPLAY_DELAY = 5000;

const GalleryCarousel = ({ items, onSelect }: Props) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: AUTOPLAY_DELAY, stopOnInteraction: false, stopOnMouseEnter: true }),
  ]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setActiveIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => { emblaApi.off("select", onSelect); };
  }, [emblaApi]);

  // Progress bar animation
  useEffect(() => {
    setProgress(0);
    const start = Date.now();
    let raf: number;
    const tick = () => {
      const elapsed = Date.now() - start;
      setProgress(Math.min(elapsed / AUTOPLAY_DELAY, 1));
      if (elapsed < AUTOPLAY_DELAY) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activeIndex]);

  if (!items.length) return null;

  return (
    <div className="relative group">
      <div className="overflow-hidden rounded-2xl" ref={emblaRef}>
        <div className="flex">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="relative min-w-0 flex-[0_0_100%] cursor-pointer"
              onClick={() => onSelect(item.id)}
            >
              <div className="aspect-[21/9] relative overflow-hidden">
                {/* Ken Burns effect — scale animates on active slide */}
                <motion.img
                  src={item.media_url}
                  alt={item.alt_text || item.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  animate={idx === activeIndex ? { scale: [1, 1.08] } : { scale: 1 }}
                  transition={idx === activeIndex ? { duration: AUTOPLAY_DELAY / 1000, ease: "linear" } : { duration: 0.3 }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />

                {/* Parallax text entry */}
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                  <motion.span
                    key={`badge-${activeIndex}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.4 }}
                    className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground mb-2 inline-block"
                  >
                    {categoryLabels[item.category] || item.category}
                  </motion.span>
                  <motion.h3
                    key={`title-${activeIndex}`}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.5 }}
                    className="font-heading text-2xl md:text-3xl font-bold text-background"
                  >
                    {item.title}
                  </motion.h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex justify-center mt-1">
        {items.map((_, idx) => (
          <button
            key={idx}
            onClick={() => emblaApi?.scrollTo(idx)}
            className="flex h-11 items-center justify-center px-1"
            aria-label={`Slide ${idx + 1}`}
          >
            <span
              className="relative block h-1.5 rounded-full overflow-hidden transition-all duration-300"
              style={{ width: idx === activeIndex ? 32 : 12 }}
            >
              <span className="absolute inset-0 bg-muted-foreground/30 rounded-full" />
              {idx === activeIndex && (
                <motion.span
                  className="absolute inset-0 block bg-primary rounded-full origin-left"
                  style={{ scaleX: progress }}
                />
              )}
            </span>
          </button>
        ))}
      </div>

      <button
        onClick={scrollPrev}
        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background"
        aria-label="Anterior"
      >
        <ChevronLeft size={24} className="text-foreground" />
      </button>
      <button
        onClick={scrollNext}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background"
        aria-label="Próximo"
      >
        <ChevronRight size={24} className="text-foreground" />
      </button>
    </div>
  );
};

export default GalleryCarousel;
