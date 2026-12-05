import { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { pt } from "date-fns/locale";

interface GalleryItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  media_type: string;
  media_url: string;
  thumbnail_url: string | null;
  alt_text: string | null;
  external_link: string | null;
  event_date: string | null;
}

interface Props {
  item: GalleryItem | null;
  items?: GalleryItem[];
  onClose: () => void;
  onNavigate?: (id: string) => void;
}

const categoryLabels: Record<string, string> = {
  event: "Evento",
  olympiads: "Olimpíadas",
  training: "Formação",
  partnerships: "Parcerias",
};

function getYouTubeId(url: string) {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?\s]+)/);
  return match?.[1] ?? null;
}

const GalleryLightbox = ({ item, items = [], onClose, onNavigate }: Props) => {
  const currentIndex = item ? items.findIndex((i) => i.id === item.id) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < items.length - 1;

  const goPrev = useCallback(() => {
    if (hasPrev && onNavigate) onNavigate(items[currentIndex - 1].id);
  }, [hasPrev, onNavigate, items, currentIndex]);

  const goNext = useCallback(() => {
    if (hasNext && onNavigate) onNavigate(items[currentIndex + 1].id);
  }, [hasNext, onNavigate, items, currentIndex]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose, goPrev, goNext]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-foreground/80 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            key={item.id}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 25 }}
            className="relative w-full max-w-4xl max-h-[90vh] rounded-2xl bg-card overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 rounded-full bg-foreground/50 p-2 text-background hover:bg-foreground/70 transition-colors"
              aria-label="Fechar"
            >
              <X size={20} />
            </button>

            {/* Prev/Next navigation arrows */}
            {hasPrev && (
              <button
                onClick={goPrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 rounded-full bg-background/80 p-2 shadow-lg hover:bg-background transition-colors"
                aria-label="Anterior"
              >
                <ChevronLeft size={22} className="text-foreground" />
              </button>
            )}
            {hasNext && (
              <button
                onClick={goNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 rounded-full bg-background/80 p-2 shadow-lg hover:bg-background transition-colors"
                aria-label="Próximo"
              >
                <ChevronRight size={22} className="text-foreground" />
              </button>
            )}

            <div className="overflow-y-auto max-h-[90vh]">
              {item.media_type === "video" ? (
                <div className="aspect-video w-full">
                  {getYouTubeId(item.media_url) ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${getYouTubeId(item.media_url)}?autoplay=1`}
                      className="w-full h-full"
                      allow="autoplay; encrypted-media"
                      allowFullScreen
                      title={item.title}
                    />
                  ) : (
                    <video src={item.media_url} controls className="w-full h-full object-contain" />
                  )}
                </div>
              ) : (
                <motion.div
                  key={item.media_url}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    const threshold = 50;
                    const velocity = 500;
                    if (info.offset.x < -threshold || info.velocity.x < -velocity) goNext();
                    else if (info.offset.x > threshold || info.velocity.x > velocity) goPrev();
                  }}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <motion.img
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    src={item.media_url}
                    alt={item.alt_text || item.title}
                    className="w-full max-h-[60vh] object-contain bg-muted pointer-events-none select-none"
                    draggable={false}
                  />
                </motion.div>
              )}

              <div className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    {categoryLabels[item.category] || item.category}
                  </span>
                  {item.event_date && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar size={12} />
                      {format(new Date(item.event_date), "d MMM yyyy", { locale: pt })}
                    </span>
                  )}
                  {items.length > 1 && (
                    <span className="text-xs text-muted-foreground ml-auto">
                      {currentIndex + 1} / {items.length}
                    </span>
                  )}
                </div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-2">{item.title}</h2>
                {item.description && (
                  <p className="text-muted-foreground leading-relaxed mb-4">{item.description}</p>
                )}
                {item.external_link && (
                  <a
                    href={item.external_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    Ver publicação <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GalleryLightbox;
