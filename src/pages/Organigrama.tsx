import Layout from "@/components/Layout";
import Section from "@/components/Section";
import { PageSEO } from "@/components/SEOSchemas";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import OrganizationalStructure from "@/components/OrganizationalStructure";
const organigramaImg = "/media/organigrama-oficial.png";
import { useTranslation } from "react-i18next";
import { useCallback, useRef, useState, useMemo } from "react";
import { ZoomIn, X, Maximize2 } from "lucide-react";

/* ──────────── floating particles ──────────── */
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: `${Math.random() * 100}%`,
  y: `${Math.random() * 100}%`,
  size: 4 + Math.random() * 12,
  duration: 4 + Math.random() * 6,
  delay: Math.random() * 3,
  opacity: 0.08 + Math.random() * 0.15,
}));

/* ──────────── letter stagger component ──────────── */
const StaggerText = ({ text, className }: { text: string; className?: string }) => (
  <span className={className} aria-label={text}>
    {text.split("").map((char, i) => (
      <motion.span
        key={i}
        initial={{ opacity: 0, y: 40, rotateX: -90 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ delay: 0.05 * i, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="inline-block"
        style={{ transformOrigin: "bottom" }}
      >
        {char === " " ? "\u00A0" : char}
      </motion.span>
    ))}
  </span>
);

/* ──────────── main page ──────────── */
const Organigrama = () => {
  const { t } = useTranslation();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  /* ── 3D tilt ── */
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [8, -8]), { stiffness: 200, damping: 30 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-8, 8]), { stiffness: 200, damping: 30 });
  const glowX = useMotionValue("50%");
  const glowY = useMotionValue("50%");

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      mouseX.set(x);
      mouseY.set(y);
      glowX.set(`${x * 100}%`);
      glowY.set(`${y * 100}%`);
    },
    [mouseX, mouseY, glowX, glowY]
  );

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    glowX.set("50%");
    glowY.set("50%");
  }, [mouseX, mouseY, glowX, glowY]);

  /* ── lightbox zoom ── */
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.stopPropagation();
    setZoomLevel((z) => Math.min(4, Math.max(0.5, z - e.deltaY * 0.002)));
  }, []);

  /* ── decorative SVG lines ── */
  const decorativeLines = useMemo(
    () => [
      "M0,60 Q150,20 300,60 T600,60",
      "M0,40 Q200,80 400,40 T800,40",
      "M0,80 Q100,30 250,70 T500,80",
    ],
    []
  );

  return (
    <Layout>
      <PageSEO title={t("organigrama.seoTitle")} description={t("organigrama.seoDesc")} path="/organigrama" />

      <Section className="relative overflow-hidden min-h-[80vh] flex flex-col items-center justify-center">
        {/* ── floating particles ── */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          {PARTICLES.map((p) => (
            <motion.div
              key={p.id}
              className="absolute rounded-full bg-primary/20"
              style={{ left: p.x, top: p.y, width: p.size, height: p.size }}
              animate={{ y: [0, -30, 0], opacity: [p.opacity, p.opacity * 2, p.opacity] }}
              transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
            />
          ))}
        </div>

        {/* ── animated SVG lines ── */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.07]" aria-hidden>
          <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 800 100">
            {decorativeLines.map((d, i) => (
              <motion.path
                key={i}
                d={d}
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2.5, delay: i * 0.4, ease: "easeInOut" }}
              />
            ))}
          </svg>
        </div>

        {/* ── cinematic title ── */}
        <div className="relative z-10 text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-heading font-bold text-foreground mb-4 perspective-[800px]">
            <StaggerText text={t("organigrama.title")} />
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            {t("organigrama.subtitle")}
          </motion.p>

          {/* ── animated underline ── */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 1.6, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-4 h-1 w-24 rounded-full bg-accent origin-left"
          />
        </div>

        {/* ── 3D tilt image card ── */}
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0, scale: 0.85, y: 60 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-4xl mx-auto"
        >
          {/* animated border gradient wrapper */}
          <div className="organigrama-border-glow rounded-2xl p-[3px]">
            <motion.div
              className="relative rounded-2xl overflow-hidden bg-card cursor-pointer group"
              style={{ perspective: 1000, rotateX, rotateY, transformStyle: "preserve-3d" }}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              onClick={() => { setLightboxOpen(true); setZoomLevel(1); }}
            >
              {/* shine sweep overlay */}
              <div className="organigrama-shine absolute inset-0 z-20 pointer-events-none rounded-2xl" />

              {/* glow that follows cursor */}
              <motion.div
                className="absolute inset-0 z-10 pointer-events-none rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: useTransform(
                    [glowX, glowY],
                    ([x, y]) => `radial-gradient(600px circle at ${x} ${y}, hsl(var(--primary) / 0.15), transparent 60%)`
                  ),
                }}
              />

              {/* dramatic shadow on hover */}
              <motion.div
                className="absolute -inset-2 z-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  boxShadow:
                    "0 25px 60px -15px hsl(var(--primary) / 0.25), 0 10px 30px -10px hsl(var(--primary) / 0.15), 0 0 40px hsl(var(--accent) / 0.1)",
                }}
              />

              <img
                src={organigramaImg}
                alt={t("organigrama.alt")}
                className="w-full h-auto relative z-[1] transition-transform duration-700 group-hover:scale-[1.03]"
                loading="lazy"
                decoding="async"
              />

              {/* pulse icon overlay */}
              <motion.div
                className="absolute bottom-4 right-4 z-30 flex items-center gap-2 bg-background/80 backdrop-blur-md px-3 py-2 rounded-full border border-border shadow-lg"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <ZoomIn className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium text-foreground">{t("organigrama.zoomHint", "Clique para ampliar")}</span>
              </motion.div>
            </motion.div>
          </div>

          {/* floating badge */}
          <motion.div
            className="absolute -top-4 -right-4 z-20"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="flex items-center gap-1.5 bg-primary text-primary-foreground px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
              <Maximize2 className="w-3 h-3" />
              {t("organigrama.interactive", "Interactivo")}
            </div>
          </motion.div>
        </motion.div>

        {/* ── Lightbox ── */}
        <AnimatePresence>
          {lightboxOpen && (
            <motion.div
              className="fixed inset-0 z-[100] flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* backdrop */}
              <motion.div
                className="absolute inset-0 bg-background/90 backdrop-blur-xl"
                onClick={() => setLightboxOpen(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />

              {/* close button */}
              <motion.button
                className="absolute top-6 right-6 z-[110] p-3 rounded-full bg-card border border-border shadow-xl text-foreground hover:bg-muted transition-colors"
                onClick={() => setLightboxOpen(false)}
                initial={{ opacity: 0, rotate: -180, scale: 0 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 180, scale: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                whileHover={{ rotate: 90 }}
              >
                <X className="w-6 h-6" />
              </motion.button>

              {/* zoom controls */}
              <motion.div
                className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[110] flex items-center gap-3 bg-card/90 backdrop-blur-md border border-border rounded-full px-4 py-2 shadow-xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ delay: 0.2 }}
              >
                <button
                  className="text-foreground hover:text-primary transition-colors font-bold text-lg px-2"
                  onClick={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))}
                >
                  −
                </button>
                <span className="text-sm text-muted-foreground min-w-[4ch] text-center">{Math.round(zoomLevel * 100)}%</span>
                <button
                  className="text-foreground hover:text-primary transition-colors font-bold text-lg px-2"
                  onClick={() => setZoomLevel((z) => Math.min(4, z + 0.25))}
                >
                  +
                </button>
              </motion.div>

              {/* image */}
              <motion.div
                className="relative z-[105] max-w-[95vw] max-h-[90vh] overflow-auto rounded-xl"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 25 }}
                onWheel={handleWheel}
              >
                <img
                  src={organigramaImg}
                  alt={t("organigrama.alt")}
                  className="block transition-transform duration-300 ease-out"
                  style={{ transform: `scale(${zoomLevel})`, transformOrigin: "center center" }}
                  draggable={false}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <OrganizationalStructure />
      </Section>
    </Layout>
  );
};

export default Organigrama;
