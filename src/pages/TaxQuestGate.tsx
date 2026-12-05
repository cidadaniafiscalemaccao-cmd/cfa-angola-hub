import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Rocket, Sparkles, Gamepad2, GraduationCap, ExternalLink } from "lucide-react";
import Layout from "@/components/Layout";
import { PageSEO } from "@/components/SEOSchemas";
import Fireworks from "@/components/Fireworks";
import {
  isTaxQuestUnlocked,
  TAX_QUEST_EXTERNAL_URL,
  TAX_QUEST_UNLOCK_ISO,
  TAX_QUEST_UNLOCK_LABEL,
} from "@/lib/taxQuestGate";
import { getTimeRemaining } from "@/lib/eventDates";
import comingSoonImg from "@/assets/taxquest-coming-soon.jpg";

const TaxQuestGate = () => {
  const unlocked = isTaxQuestUnlocked();
  const [remaining, setRemaining] = useState(() => getTimeRemaining(TAX_QUEST_UNLOCK_ISO));
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("event", unlocked ? "taxquest_launch_view" : "taxquest_gate_view");
    }
    if (unlocked) {
      // Short celebratory launch screen, then hand over to the platform.
      const t = setTimeout(() => window.location.replace(TAX_QUEST_EXTERNAL_URL), 2200);
      return () => clearTimeout(t);
    }
    const i = setInterval(() => setRemaining(getTimeRemaining(TAX_QUEST_UNLOCK_ISO)), 1000);
    return () => clearInterval(i);
  }, [unlocked]);

  if (unlocked) {
    return (
      <Layout>
        <PageSEO
          title="Tax Quest | CFA"
          description="A Tax Quest, plataforma digital de educação fiscal da CFA, já está disponível."
          path="/tax-quest"
          noindex
        />
        <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden section-padding">
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(60% 50% at 50% 40%, hsl(var(--primary) / 0.14), transparent 70%), radial-gradient(50% 40% at 80% 80%, hsl(var(--gold) / 0.14), transparent 70%)",
            }}
          />
          <Fireworks bursts={6} sparks={14} className="opacity-90" />
          <div className="relative text-center animate-fade-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--gold)/0.35)] bg-[hsl(var(--gold)/0.15)] px-4 py-1.5 text-sm font-bold text-foreground badge-shine">
              <Sparkles size={15} /> Lançada
            </span>
            <h1 className="font-heading mt-5 text-3xl md:text-5xl font-bold text-foreground">
              A Tax Quest está no ar!
            </h1>
            <p className="mt-4 text-muted-foreground">A abrir a plataforma de educação fiscal da CFA…</p>
            <a
              href={TAX_QUEST_EXTERNAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-all hover:bg-primary/90 hover:-translate-y-0.5"
            >
              Entrar agora <ExternalLink size={15} />
            </a>
          </div>
        </section>
      </Layout>
    );
  }

  const units = [
    { label: "Dias", value: remaining.days },
    { label: "Horas", value: remaining.hours },
    { label: "Min", value: remaining.minutes },
    { label: "Seg", value: remaining.seconds },
  ];

  return (
    <Layout>
      <PageSEO
        title="Tax Quest em Desenvolvimento | CFA"
        description={`A Tax Quest, plataforma digital de educação fiscal da CFA, tem lançamento previsto para ${TAX_QUEST_UNLOCK_LABEL}.`}
        path="/tax-quest"
        noindex
      />
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5 section-padding">
        {/* Layered glow + slow floating blobs */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 45% at 15% 10%, hsl(var(--primary) / 0.12), transparent 70%), radial-gradient(50% 45% at 90% 85%, hsl(var(--gold) / 0.12), transparent 70%)",
          }}
        />
        <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl float-slow" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-accent/10 blur-3xl float-slow" style={{ animationDelay: "2s" }} />
        <Fireworks bursts={4} sparks={12} className="opacity-70" />

        <div className="container-narrow relative grid gap-12 md:grid-cols-2 items-center">
          <div className="order-2 md:order-1 animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/15 border border-accent/30 px-4 py-1.5 text-sm font-semibold text-accent-foreground">
              <Rocket size={16} className="animate-pulse" /> Em desenvolvimento
            </div>
            <h1 className="font-heading mt-4 text-3xl md:text-5xl font-bold text-foreground leading-tight">
              Uma nova experiência de aprendizagem fiscal está a chegar.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
              O <strong>Tax Quest</strong> está em desenvolvimento para proporcionar uma experiência
              interactiva, educativa e divertida de aprendizagem sobre fiscalidade e cidadania.
            </p>

            {/* Countdown */}
            <div className="mt-8 rounded-2xl border border-primary/20 bg-card/70 backdrop-blur-xl p-5 shadow-xl promo-glow">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Lançamento previsto</p>
              <p className="font-heading text-lg font-bold text-primary mt-1">{TAX_QUEST_UNLOCK_LABEL}</p>
              <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
                {units.map((u) => (
                  <div
                    key={u.label}
                    className="rounded-xl border border-primary/15 bg-primary/5 py-3 text-center shadow-sm transition-transform duration-200 hover:-translate-y-1"
                  >
                    <p className="overflow-hidden font-heading text-2xl md:text-3xl font-bold text-primary tabular-nums">
                      <span key={u.value} className="digit-roll inline-block">
                        {String(u.value).padStart(2, "0")}
                      </span>
                    </p>
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground mt-1">{u.label}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted-foreground italic">
                Data prevista, sujeita a confirmação — poderá ser ajustada caso sejam necessários mais testes ou melhorias.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-all hover:bg-primary/90 hover:-translate-y-0.5"
              >
                <ArrowLeft size={16} /> Voltar à Página Inicial
              </Link>
              <Link
                to="/sobre"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-6 py-3 text-sm font-semibold text-foreground transition-all hover:bg-muted hover:-translate-y-0.5"
              >
                Conhecer a CFA
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                { icon: Gamepad2, label: "Jogos & Missões" },
                { icon: GraduationCap, label: "Aprendizagem" },
                { icon: Sparkles, label: "Interactivo" },
              ].map((f) => (
                <div
                  key={f.label}
                  className="rounded-lg border border-border bg-card/60 backdrop-blur px-3 py-2 text-center transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
                >
                  <f.icon className="mx-auto text-primary" size={18} />
                  <p className="mt-1 text-[11px] font-semibold text-foreground">{f.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="order-1 md:order-2 relative"
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setTilt({
                x: ((e.clientX - r.left) / r.width - 0.5) * 8,
                y: ((e.clientY - r.top) / r.height - 0.5) * -8,
              });
            }}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
          >
            <div
              className="relative rounded-2xl overflow-hidden shadow-2xl promo-glow transition-transform duration-300"
              style={{ transform: `perspective(900px) rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)` }}
            >
              <img
                src={comingSoonImg}
                alt="Tax Quest em desenvolvimento — plataforma digital de educação fiscal"
                width={1024}
                height={1024}
                loading="lazy"
                className="w-full h-auto"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/25 via-transparent to-transparent" />
            </div>
            <div className="absolute -top-3 -right-3 rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-accent-foreground shadow-lg animate-pulse">
              Em breve
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default TaxQuestGate;
