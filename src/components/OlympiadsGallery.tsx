import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import olympiadEtiandra from "@/assets/olympiad-etiandra.jpg";
import olympiadArao from "@/assets/olympiad-arao.jpg";
import { Trophy } from "lucide-react";

const olympiadVictor = "/media/olympiad-victor.webp";

const images = [olympiadEtiandra, olympiadArao];

type Winner = { name: string; achievement: string; description: string; image: string };

const WinnerCard = ({ w, i, onClick }: { w: Winner; i: number; onClick: () => void }) => {
  const { t } = useTranslation();
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: i * 0.15 }}
      onClick={onClick}
      className="group relative rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-left"
      aria-label={t("olympiads.viewDetails", { name: w.name })}
    >
      <div className="aspect-[4/5] overflow-hidden">
        <img
          src={w.image}
          alt={`${w.name} — ${w.achievement}`}
          className="w-full h-full object-cover transition-transform duration-400 ease-out group-hover:scale-[1.06]"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
        <p className="font-heading text-sm font-bold text-primary-foreground">{w.name}</p>
        <p className="text-xs text-primary-foreground/80 mt-1">{w.achievement}</p>
      </div>
      <div className="sm:group-hover:opacity-0 transition-opacity duration-300 p-4 text-center bg-card">
        <p className="font-heading text-sm font-bold text-foreground">{w.name}</p>
        <p className="text-xs text-muted-foreground mt-1">{w.achievement}</p>
      </div>
    </motion.button>
  );
};

const InstitutionalCard = () => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const paragraphs = [
    t("olympiads.p1"),
    t("olympiads.p2"),
    t("olympiads.p3"),
    t("olympiads.p4"),
  ];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && expanded) setExpanded(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [expanded]);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="col-span-full max-w-2xl mx-auto w-full"
    >
      <div
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setExpanded(!expanded);
          }
        }}
        className={`relative rounded-[14px] border border-border bg-card shadow-md overflow-hidden cursor-pointer transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-lg group ${expanded ? "shadow-lg" : ""}`}
      >
        <div className="absolute top-0 left-0 h-[3px] bg-accent transition-all duration-500 ease-in-out group-hover:w-full" style={{ width: expanded ? "100%" : "0%" }} />
        <div className="absolute top-0 left-0 h-[3px] w-full bg-accent/20" />

        <div className="p-8 md:p-10">
          <div className="text-center">
            <p className="font-heading text-xl md:text-2xl font-bold text-foreground leading-snug">
              {t("olympiads.titleLine1")}
            </p>
            <p className="font-heading text-xl md:text-2xl font-bold text-foreground leading-snug mt-1">
              {t("olympiads.titleLine2")}
            </p>
            {!expanded && (
              <div className="mt-5 flex flex-col items-center gap-2 text-muted-foreground">
                <span className="text-xs uppercase tracking-widest">{t("olympiads.clickToRead")}</span>
                <ChevronDown size={16} className="animate-bounce" />
              </div>
            )}
          </div>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-8 space-y-5">
                  {paragraphs.map((text, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.2, duration: 0.4 }}
                      className="text-muted-foreground leading-relaxed text-[15px]"
                    >
                      {text}
                    </motion.p>
                  ))}
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + paragraphs.length * 0.2, duration: 0.4 }}
                    className="text-foreground font-semibold leading-relaxed text-[15px] pt-2"
                  >
                    {t("olympiads.closing")}
                  </motion.p>
                </div>
                <div className="mt-6 flex justify-center">
                  <span className="text-xs text-muted-foreground uppercase tracking-widest">
                    {t("olympiads.clickToClose")}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

const OlympiadsGallery = () => {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<number | null>(null);

  const winners: Winner[] = [
    {
      name: t("olympiads.winner1Name"),
      achievement: t("olympiads.winner1Achievement"),
      description: t("olympiads.winner1Desc"),
      image: images[0],
    },
    {
      name: t("olympiads.winner2Name"),
      achievement: t("olympiads.winner2Achievement"),
      description: t("olympiads.winner2Desc"),
      image: images[1],
    },
  ];

  return (
    <>
      <div className="grid sm:grid-cols-2 gap-8 max-w-3xl mx-auto">
        <WinnerCard w={winners[0]} i={0} onClick={() => setSelected(0)} />
        <WinnerCard w={winners[1]} i={1} onClick={() => setSelected(1)} />
        <InstitutionalCard />
      </div>

      {/* Complementary card — Victor Agostinho */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mt-10 max-w-3xl mx-auto"
      >
        <div className="rounded-2xl overflow-hidden border border-border bg-gradient-to-br from-primary/5 via-background to-accent/5 shadow-sm">
          <div className="grid sm:grid-cols-[180px_1fr] gap-0 items-stretch">
            <div className="relative bg-primary/5">
              <img
                src={olympiadVictor}
                alt={t("olympiads.victorName", "Victor Agostinho — 1.º Classificado nas Olimpíadas Tributárias")}
                className="w-full h-full object-cover aspect-[3/4] sm:aspect-auto"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="p-5 sm:p-6 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-2">
                <Trophy size={16} className="text-accent" />
                <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-accent-foreground bg-accent/20 px-2 py-0.5 rounded">
                  {t("olympiads.institutionalMotto", "Vencemos e formamos vencedores.")}
                </span>
              </div>
              <h4 className="font-heading text-lg font-bold text-foreground">
                {t("olympiads.victorName", "Victor Agostinho")}
              </h4>
              <p className="text-sm font-semibold text-primary mt-1">
                {t("olympiads.victorAchievement", "1.º Classificado — II Ciclo do Ensino Secundário")}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {t("olympiads.victorSchool", "Complexo Escolar Dom Bosco n.º 1312 / Luanda")}
              </p>
              <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                {t("olympiads.victorDesc", "Fundador da CFA e Coordenador de Conteúdos e TI, Victor representa o compromisso da CFA com a excelência: formar jovens capazes de alcançar resultados de destaque em iniciativas nacionais de educação fiscal.")}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {selected !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/80 p-4"
            onClick={() => setSelected(null)}
            onKeyDown={(e) => e.key === "Escape" && setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label={winners[selected].name}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative bg-card rounded-xl overflow-hidden shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelected(null)}
                className="absolute top-3 right-3 z-10 rounded-full bg-foreground/60 p-1.5 text-primary-foreground hover:bg-foreground/80 transition-colors"
                aria-label={t("olympiads.close")}
              >
                <X size={18} />
              </button>
              <img
                src={winners[selected].image}
                alt={`${winners[selected].name} — ${winners[selected].achievement}`}
                className="w-full object-contain max-h-[60vh]"
              />
              <div className="p-6 space-y-2">
                <h3 className="font-heading text-lg font-bold text-foreground">{winners[selected].name}</h3>
                <p className="text-sm font-semibold text-primary">{winners[selected].achievement}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{winners[selected].description}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default OlympiadsGallery;
