import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Sparkles, X, ArrowRight, Megaphone } from "lucide-react";
import { getTimeRemaining } from "@/lib/eventDates";
import { supabase } from "@/integrations/supabase/client";
import Fireworks from "@/components/Fireworks";

/** Floating site announcement, managed in /gestao/anuncios. Shows the first active one. */
const TaxQuestPromoCard = () => {
  const { data: ad } = useQuery({
    queryKey: ["site-announcement"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const nowIso = new Date().toISOString();
      const { data } = await supabase
        .from("site_announcements")
        .select("*")
        .eq("active", true)
        .or(`starts_at.is.null,starts_at.lte.${nowIso}`)
        .or(`ends_at.is.null,ends_at.gt.${nowIso}`)
        .order("sort_order")
        .order("created_at", { ascending: false })
        .limit(1);
      return data?.[0] ?? null;
    },
  });

  const [visible, setVisible] = useState(false);
  const [burst, setBurst] = useState(0);
  const [tick, setTick] = useState(0);
  const shown = useRef(false);
  const dismissKey = ad ? `announcement-dismissed-${ad.id}-${ad.updated_at}` : "";

  useEffect(() => {
    if (!ad || sessionStorage.getItem(dismissKey) === "1") return;
    const t = setTimeout(() => {
      if (shown.current) return;
      shown.current = true;
      setVisible(true);
      setBurst((b) => b + 1);
    }, 800);
    const interval = setInterval(() => setTick((x) => x + 1), 30_000);
    return () => {
      clearTimeout(t);
      clearInterval(interval);
    };
  }, [ad, dismissKey]);

  if (!ad || !visible) return null;
  void tick;

  let label: string | null = null;
  if (ad.countdown_to) {
    const r = getTimeRemaining(ad.countdown_to);
    label = r.expired ? "Já disponível!" : r.days > 1 ? `Faltam ${r.days} dias` : r.days === 1 ? "Falta 1 dia" : r.hours > 0 ? `Faltam ${r.hours}h` : "É hoje!";
  }

  const external = /^https?:\/\//i.test(ad.link_url);
  const cls =
    "group relative block overflow-hidden rounded-2xl border border-primary/25 bg-card/80 backdrop-blur-xl shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 promo-glow";

  const handleDismiss = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    sessionStorage.setItem(dismissKey, "1");
    setVisible(false);
  };

  const inner = (
    <>
      <div
        aria-hidden
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(120% 90% at 0% 0%, hsl(var(--primary) / 0.14), transparent 60%), radial-gradient(120% 90% at 100% 100%, hsl(var(--gold) / 0.16), transparent 60%)",
        }}
      />
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-[hsl(var(--gold))]" />
      {ad.show_fireworks ? <Fireworks bursts={3} sparks={10} playKey={burst} /> : null}

      <button
        onClick={handleDismiss}
        aria-label="Fechar"
        className="absolute top-2 right-2 z-10 rounded-full p-1.5 text-muted-foreground hover:bg-muted transition-colors"
      >
        <X size={14} />
      </button>

      <div className="relative p-4 pr-8">
        {ad.badge || label ? (
          <div className="mb-1.5 flex items-center gap-2">
            {ad.badge ? (
              <span
                className="inline-flex items-center gap-1 rounded-full border border-[hsl(var(--gold)/0.35)] bg-[hsl(var(--gold)/0.15)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-foreground badge-shine"
                style={{ fontFamily: "'Agbalumo', cursive" }}
              >
                <Sparkles size={11} /> {ad.badge}
              </span>
            ) : null}
            {label ? (
              <span key={label} className="digit-roll text-[11px] font-semibold text-primary tabular-nums">
                {label}
              </span>
            ) : null}
          </div>
        ) : null}
        <p className="font-heading text-sm font-bold text-foreground leading-snug">{ad.title}</p>
        {ad.description ? <p className="mt-1 text-xs text-muted-foreground">{ad.description}</p> : null}
        <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <Megaphone size={13} /> {ad.cta_label}
          <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </>
  );

  return (
    <div
      className="fixed z-40 bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 sm:max-w-sm animate-slide-up"
      role="complementary"
      aria-label={ad.title}
    >
      {external ? (
        <a href={ad.link_url} target="_blank" rel="noopener noreferrer" onMouseEnter={() => setBurst((b) => b + 1)} className={cls}>
          {inner}
        </a>
      ) : (
        <Link to={ad.link_url} onMouseEnter={() => setBurst((b) => b + 1)} className={cls}>
          {inner}
        </Link>
      )}
    </div>
  );
};

export default TaxQuestPromoCard;
