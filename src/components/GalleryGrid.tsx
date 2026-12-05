import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Calendar, ZoomIn } from "lucide-react";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface GalleryItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  media_type: string;
  media_url: string;
  thumbnail_url: string | null;
  alt_text: string | null;
  event_date: string | null;
}

interface Props {
  items: GalleryItem[];
  onSelect: (id: string) => void;
}

const categories = [
  { value: "all", label: "Todos" },
  { value: "event", label: "Eventos" },
  { value: "olympiads", label: "Olimpíadas" },
  { value: "training", label: "Formação" },
  { value: "partnerships", label: "Parcerias" },
];

const categoryLabels: Record<string, string> = {
  event: "Evento",
  olympiads: "Olimpíadas",
  training: "Formação",
  partnerships: "Parcerias",
};

function getYouTubeThumbnail(url: string) {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?\s]+)/);
  return match?.[1] ? `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg` : null;
}

function ImageWithShimmer({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded && (
        <Skeleton className="absolute inset-0 rounded-none" />
      )}
      <img
        src={src}
        alt={alt}
        className={`${className} transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
      />
    </>
  );
}

const GalleryGrid = ({ items, onSelect }: Props) => {
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? items : items.filter((i) => i.category === filter);

  const getCategoryCount = useCallback(
    (value: string) => (value === "all" ? items.length : items.filter((i) => i.category === value).length),
    [items]
  );

  return (
    <div>
      {/* Filter buttons with counter badges */}
      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        {categories.map((cat) => {
          const count = getCategoryCount(cat.value);
          return (
            <motion.button
              key={cat.value}
              onClick={() => setFilter(cat.value)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors inline-flex items-center gap-2 ${
                filter === cat.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {cat.label}
              <Badge
                variant={filter === cat.value ? "secondary" : "outline"}
                className="text-[10px] px-1.5 py-0 h-5 min-w-[20px] justify-center"
              >
                {count}
              </Badge>
            </motion.button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-muted-foreground py-12"
        >
          Nenhum item encontrado nesta categoria.
        </motion.p>
      ) : (
        <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => {
              const thumb =
                item.media_type === "video"
                  ? item.thumbnail_url || getYouTubeThumbnail(item.media_url) || ""
                  : item.media_url;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, layout: { duration: 0.35 } }}
                  className="group cursor-pointer rounded-xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-xl transition-shadow"
                  onClick={() => onSelect(item.id)}
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <ImageWithShimmer
                      src={thumb}
                      alt={item.alt_text || item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />

                    {/* Hover overlay with zoom icon */}
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center">
                      <motion.div
                        initial={{ scale: 0 }}
                        whileHover={{ scale: 1 }}
                        className="rounded-full bg-background/90 p-3 mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"
                      >
                        <ZoomIn size={22} className="text-primary" />
                      </motion.div>
                      <h3 className="font-heading text-lg font-bold text-background px-4 text-center translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                        {item.title}
                      </h3>
                    </div>

                    {/* Video play icon */}
                    {item.media_type === "video" && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none group-hover:opacity-0 transition-opacity duration-300">
                        <div className="rounded-full bg-background/80 p-3 shadow-lg">
                          <Play size={24} className="text-primary ml-0.5" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-primary">
                        {categoryLabels[item.category] || item.category}
                      </span>
                      {item.event_date && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar size={12} />
                          {format(new Date(item.event_date), "d MMM yyyy", { locale: pt })}
                        </span>
                      )}
                    </div>
                    <h3 className="font-heading text-base font-bold text-foreground line-clamp-1">{item.title}</h3>
                    {item.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{item.description}</p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};

export default GalleryGrid;
