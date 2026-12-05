import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { PageSEO } from "@/components/SEOSchemas";
import GalleryCarousel from "@/components/GalleryCarousel";
import GalleryGrid from "@/components/GalleryGrid";
import GalleryLightbox from "@/components/GalleryLightbox";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Image, Video } from "lucide-react";

function AnimatedNumber({ end, duration = 1200 }: { end: number; duration?: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (end === 0) return;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setCount(Math.floor(p * end));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [end, duration]);
  return <>{count}</>;
}

const Gallery = () => {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["gallery-items"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gallery_items")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const featured = useMemo(() => items.filter((i) => i.featured), [items]);
  const selectedItem = useMemo(() => items.find((i) => i.id === selectedId) ?? null, [items, selectedId]);

  const photoCount = useMemo(() => items.filter((i) => i.media_type === "image").length, [items]);
  const videoCount = useMemo(() => items.filter((i) => i.media_type === "video").length, [items]);

  return (
    <Layout>
      <PageSEO title={t("gallery.seoTitle")} description={t("gallery.seoDesc")} path="/galeria" />
      <Section>
        <SectionHeader as="h1" title={t("gallery.title")} subtitle={t("gallery.subtitle")} />

        {/* Animated stats */}
        {!isLoading && items.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex justify-center gap-8 mb-10"
          >
            <div className="flex items-center gap-2 text-muted-foreground">
              <Image size={18} className="text-primary" />
              <span className="font-heading font-bold text-foreground text-lg">
                <AnimatedNumber end={photoCount} />
              </span>
              <span className="text-sm">fotos</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Video size={18} className="text-primary" />
              <span className="font-heading font-bold text-foreground text-lg">
                <AnimatedNumber end={videoCount} />
              </span>
              <span className="text-sm">vídeos</span>
            </div>
          </motion.div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : (
          <>
            {featured.length > 0 && (
              <div className="mb-12">
                <GalleryCarousel items={featured} onSelect={setSelectedId} />
              </div>
            )}
            <GalleryGrid items={items} onSelect={setSelectedId} />
          </>
        )}
      </Section>
      <GalleryLightbox
        item={selectedItem}
        items={items}
        onClose={() => setSelectedId(null)}
        onNavigate={setSelectedId}
      />
    </Layout>
  );
};

export default Gallery;
