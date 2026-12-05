import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Calendar, MapPin, Clock, Download, CheckCircle2, ArrowRight, Users, Sparkles } from "lucide-react";
import Layout from "@/components/Layout";
import { PageSEO } from "@/components/SEOSchemas";
import { pingIndexNow, SITE_ORIGIN } from "@/lib/indexnow";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";

const PDF_URL = "/programa/Programa-Oficial-I-Workshop-Educacao-Fiscal-e-Cidadania-Jovem-CFA.pdf";

type Item = { time: string; title: string; details?: string[]; session?: string };

const program: Item[] = [
  { time: "08h30 – 09h00", title: "Recepção e Credenciamento", details: ["Recepção das entidades convidadas", "Credenciamento dos participantes", "Organização da plateia"] },
  { time: "09h00 – 09h15", title: "Sessão de Abertura", details: ["Condução: Fátima Lunga e Noé Lunga", "Boas-vindas aos participantes", "Apresentação do I Workshop de Educação Fiscal e Cidadania Jovem", "Apresentação da CFA – Cidadania Fiscal em Acção", "Referência à parceria institucional com a Administração Geral Tributária (AGT)", "Cumprimentos às entidades presentes"] },
  { time: "09h15 – 09h23", title: "Boas-vindas Institucionais", details: ["Direcção do Complexo Escolar n.º 1312, Dom Bosco"] },
  { time: "09h23 – 09h30", title: "Momento Cultural — Declamação Poética", details: ["Tema: Juventude, Cidadania e Responsabilidade Social"] },
  { time: "09h30 – 10h10", title: "Educação Fiscal e Cidadania Jovem", session: "SESSÃO I — Educação Fiscal e Cidadania Jovem", details: ["Apresentação: Administração Geral Tributária (AGT)", "Tema: «Educação Fiscal e Cidadania Jovem»"] },
  { time: "10h10 – 10h20", title: "Perguntas e Respostas", details: ["Interacção entre os participantes e o representante da Administração Geral Tributária."] },
  { time: "10h20 – 10h50", title: "Da Sala de Aula ao Mercado: Disciplina, Preparação e Visão Profissional", session: "SESSÃO II — Desenvolvimento Pessoal e Preparação para o Futuro", details: ["Oradora: Aida Silvério"] },
  { time: "10h50 – 11h00", title: "Perguntas e Respostas", details: ["Interacção entre os participantes e a oradora."] },
  { time: "11h00 – 11h10", title: "Momento Cultural — Apresentação de Dança" },
  { time: "11h10 – 11h15", title: "Momento Institucional — Apresentação dos Kanucos CFA", details: ["Breve intervenção dinâmica e educativa, reforçando a importância da educação fiscal e da cidadania jovem."] },
  { time: "11h15 – 11h45", title: "O Papel da CFA na Promoção da Cidadania Fiscal", session: "SESSÃO III — A CFA na Promoção da Cidadania Fiscal", details: ["Apresentação Institucional", "Marcos Mateus — Coordenador-Geral da CFA", "Elias Zeferino — Coordenador de Comunicação Estratégica e Marketing da CFA"] },
  { time: "11h45 – 12h05", title: "Apresentação da Plataforma Tax Quest", session: "SESSÃO IV — Inovação e Tecnologia", details: ["Apresentação Institucional", "Victor Agostinho — Coordenador de Conteúdos e Tecnologias de Informação da CFA"] },
  { time: "12h05 – 12h22", title: "Cerimónia de Entrega de Quadros de Agradecimento e Encerramento Oficial", session: "SESSÃO V — Reconhecimento Institucional", details: ["Teodor Feliciano — Coordenador de Relações Institucionais e Expansão da CFA", "Agradecimentos institucionais", "Reconhecimento dos oradores", "Os parceiros poderão dirigir uma breve mensagem de agradecimento (máx. 1 minuto)"] },
  { time: "12h22 – 12h30", title: "Fotografia Oficial e Convívio", details: ["Administração Geral Tributária (AGT)", "Administração Municipal do Sambizanga (caso presente)", "Direcção do Complexo Escolar Dom Bosco n.º 1312", "Oradores e parceiros", "CFA (CG — Marcos Mateus; CCEM — Elias Zeferino; CRE — Teodor Feliciano)"] },
];

const eventSchema = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: "I Workshop de Educação Fiscal e Cidadania Jovem",
  description: "Workshop institucional promovido pela CFA – Cidadania Fiscal em Acção sobre juventude, consciência fiscal e preparação para o futuro profissional em Angola.",
  startDate: "2026-08-01T09:00:00+01:00",
  endDate: "2026-08-01T13:30:00+01:00",
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  location: {
    "@type": "Place",
    name: "Complexo Escolar Dom Bosco n.º 1312",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Complexo Escolar Dom Bosco n.º 1312",
      addressLocality: "Sambizanga",
      addressRegion: "Luanda",
      addressCountry: "AO",
    },
  },
  organizer: {
    "@type": "Organization",
    name: "CFA – Cidadania Fiscal em Acção",
    url: "https://cfaangola-org.lovable.app",
  },
  performer: { "@type": "Organization", name: "Administração Geral Tributária (AGT)" },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "AOA",
    availability: "https://schema.org/InStock",
    url: "https://cfaangola-org.lovable.app/workshop-educacao-fiscal-cidadania-jovem",
  },
  image: "https://cfaangola-org.lovable.app/images/cfa-logo.png",
};

const track = (event: string) => {
  if (typeof window !== "undefined" && (window as any).gtag) {
    (window as any).gtag("event", event);
  }
};

const internalLinks = [
  { to: "/sobre", title: "Sobre a CFA", desc: "Missão, visão e valores." },
  { to: "/areas", title: "Áreas de Actuação", desc: "Onde a CFA actua." },
  { to: "/projectos", title: "Projectos", desc: "Iniciativas em curso." },
  { to: "/impacto", title: "Impacto", desc: "Resultados alcançados." },
  { to: "/conteudo", title: "Conteúdos", desc: "Materiais educativos." },
  { to: "/galeria", title: "Galeria", desc: "Registos das acções." },
  { to: "/tax-quest", title: "Tax Quest", desc: "Plataforma digital em breve." },
  { to: "/transparencia", title: "Transparência", desc: "Prestação de contas." },
  { to: "/contacto", title: "Contactos", desc: "Fale connosco." },
];

const WorkshopEducacaoFiscal = () => {
  const [downloaded, setDownloaded] = useState(false);
  const { i18n } = useTranslation();

  useEffect(() => {
    track("workshop_view");
  }, []);

  const handleDownload = () => {
    track("programa_download_click");
    setDownloaded(true);
    pingIndexNow([`${SITE_ORIGIN}/workshop-educacao-fiscal-cidadania-jovem`]);
    // Fire-and-forget download tracking (never blocks the PDF download)
    supabase.functions
      .invoke("track-program-download", {
        body: {
          program_id: "workshop-2026",
          referrer: typeof document !== "undefined" ? document.referrer || window.location.pathname : null,
          locale: i18n.language,
        },
      })
      .catch(() => {});
  };

  return (
    <Layout>
      <PageSEO
        title="I Workshop de Educação Fiscal e Cidadania Jovem | CFA"
        description="Conheça o programa oficial do I Workshop de Educação Fiscal e Cidadania Jovem, promovido pela CFA – Cidadania Fiscal em Acção, no dia 1 de Agosto de 2026, em Luanda."
        path="/workshop-educacao-fiscal-cidadania-jovem"
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(eventSchema)}</script>
      </Helmet>

      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-[hsl(var(--navy))] text-primary-foreground">
        <div className="container-narrow section-padding relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/20 border border-accent/30 px-4 py-1.5 text-sm font-semibold text-accent">
            <Sparkles size={14} /> Evento oficial CFA
          </div>
          <h1 className="font-heading mt-5 text-3xl md:text-5xl lg:text-6xl font-bold leading-tight">
            I Workshop de Educação Fiscal e Cidadania Jovem
          </h1>
          <p className="mt-5 max-w-2xl text-lg md:text-xl text-primary-foreground/90 italic">
            "Juventude, Consciência Fiscal e Preparação para o Futuro Profissional em Angola"
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3 max-w-3xl">
            <div className="rounded-xl bg-white/10 backdrop-blur px-4 py-3 border border-white/15">
              <Calendar className="mb-2 text-accent" size={20} />
              <p className="text-xs uppercase tracking-wide text-primary-foreground/70">Data</p>
              <p className="font-semibold">1 de Agosto de 2026</p>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur px-4 py-3 border border-white/15">
              <Clock className="mb-2 text-accent" size={20} />
              <p className="text-xs uppercase tracking-wide text-primary-foreground/70">Horário</p>
              <p className="font-semibold">09h00 – 13h30</p>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur px-4 py-3 border border-white/15">
              <MapPin className="mb-2 text-accent" size={20} />
              <p className="text-xs uppercase tracking-wide text-primary-foreground/70">Local</p>
              <p className="font-semibold">Complexo Escolar Dom Bosco n.º 1312 — Sambizanga</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={PDF_URL}
              download="Programa-Oficial-I-Workshop-Educacao-Fiscal-e-Cidadania-Jovem-CFA.pdf"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3.5 text-base font-semibold text-accent-foreground hover:bg-accent/90 transition-colors shadow-lg"
            >
              <Download size={18} /> Descarregar Programa Oficial (PDF)
            </a>
            <a
              href="#programa"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/5 px-6 py-3.5 text-base font-semibold hover:bg-white/10 transition-colors"
            >
              Ver programa completo <ArrowRight size={16} />
            </a>
          </div>

          <p className="mt-6 text-sm text-primary-foreground/80">
            Organização: <strong>CFA – Cidadania Fiscal em Acção</strong> · Parceiro Institucional: <strong>Administração Geral Tributária (AGT)</strong>
          </p>
        </div>
      </section>

      {/* POST-DOWNLOAD DISCREET MESSAGE */}
      {downloaded && (
        <section className="bg-secondary/10 border-y border-secondary/20">
          <div className="container-narrow px-4 py-8">
            <div className="flex items-start gap-3 mb-5">
              <CheckCircle2 className="text-secondary shrink-0 mt-0.5" size={22} />
              <div>
                <p className="font-semibold text-foreground">Obrigado pelo seu interesse no I Workshop de Educação Fiscal e Cidadania Jovem.</p>
                <p className="text-sm text-muted-foreground mt-1">Conheça também os projectos e iniciativas da CFA.</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-5">
              {[
                { to: "/sobre", label: "Conhecer a CFA" },
                { to: "/projectos", label: "Ver Projectos" },
                { to: "/conteudo", label: "Explorar Conteúdos" },
                { to: "/galeria", label: "Ver a Galeria" },
                { to: "/tax-quest", label: "Conhecer o Tax Quest" },
              ].map((c) => (
                <Link
                  key={c.to}
                  to={c.to}
                  className="group rounded-lg border border-border bg-card px-4 py-3 text-center text-sm font-semibold text-foreground hover:border-primary hover:text-primary transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  {c.label} <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PROGRAMA */}
      <section id="programa" className="section-padding bg-background">
        <div className="container-narrow">
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Programa Oficial</h2>
            <p className="mt-3 text-muted-foreground">
              Um encontro que reúne juventude, instituições e educadores em torno da cidadania fiscal e da preparação para o futuro profissional em Angola.
            </p>
          </div>

          <ol className="mt-12 relative border-l-2 border-primary/20 ml-3 space-y-8">
            {program.map((item, i) => (
              <li key={i} className="pl-8 relative">
                <span className="absolute -left-[11px] top-1.5 h-5 w-5 rounded-full bg-primary ring-4 ring-background" />
                {item.session && (
                  <p className="mb-2 inline-block rounded-md bg-accent/20 px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent-foreground">
                    {item.session}
                  </p>
                )}
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-heading text-sm md:text-base font-bold text-primary tabular-nums">
                    {item.time}
                  </span>
                  <h3 className="font-heading text-lg md:text-xl font-semibold text-foreground">
                    {item.title}
                  </h3>
                </div>
                {item.details && (
                  <ul className="mt-2 space-y-1 text-sm md:text-base text-muted-foreground list-disc pl-5">
                    {item.details.map((d, j) => <li key={j}>{d}</li>)}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* EQUIPA */}
      <section className="section-padding bg-section-alt">
        <div className="container-narrow">
          <div className="flex items-center gap-3 mb-8">
            <Users className="text-primary" size={28} />
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Equipa de Condução</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { name: "Fátima Lunga", role: "Mestre de Cerimónias" },
              { name: "Noé Lunga", role: "Coapresentador" },
              { name: "Teodor Feliciano", role: "Responsável pelo Encerramento Institucional" },
            ].map((p) => (
              <div key={p.name} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="text-primary" size={24} />
                </div>
                <h3 className="font-heading text-lg font-bold text-foreground">{p.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{p.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LEMA */}
      <section className="section-padding bg-primary text-primary-foreground">
        <div className="container-narrow text-center max-w-3xl mx-auto">
          <p className="font-heading text-2xl md:text-4xl font-bold leading-tight">
            "Educar para Tributar, Tributar para Desenvolver."
          </p>
          <div className="my-6 mx-auto h-1 w-16 rounded-full bg-accent" />
          <p className="text-lg md:text-xl text-primary-foreground/90 italic leading-relaxed">
            "A cidadania fiscal não começa quando recebemos o primeiro salário. Começa quando compreendemos o nosso papel na construção do país."
          </p>
          <p className="mt-8 text-sm font-semibold uppercase tracking-wide text-primary-foreground/80">
            CFA – Cidadania Fiscal em Acção
          </p>
          <p className="mt-1 text-sm text-primary-foreground/70">
            Integridade • Transparência • Participação Cívica • Responsabilidade Social
          </p>
        </div>
      </section>

      {/* SOBRE A CFA */}
      <section className="section-padding bg-background">
        <div className="container-narrow grid gap-10 md:grid-cols-2 items-center">
          <div>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Sobre a CFA – Cidadania Fiscal em Acção</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              A CFA é uma organização jovem angolana dedicada à promoção da educação fiscal, cidadania,
              responsabilidade social e participação cívica, com especial atenção à juventude.
              Trabalhamos para formar uma nova geração de cidadãos mais conscientes, informados e
              preparados para participar no desenvolvimento de Angola.
            </p>
            <Link
              to="/sobre"
              onClick={() => track("cta_conheca_cfa")}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Conheça a CFA <ArrowRight size={16} />
            </Link>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 p-8 border border-border">
            <p className="font-heading text-xl font-bold text-foreground mb-3">Conheça a Tax Quest</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Uma plataforma digital de educação fiscal e aprendizagem interactiva, criada pela CFA
              para tornar a fiscalidade mais próxima, dinâmica e acessível.
            </p>
            <Link
              to="/tax-quest"
              onClick={() => track("taxquest_cta_click")}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent/90 transition-colors"
            >
              Explorar a Tax Quest <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* CONTINUE A CONHECER A CFA */}
      <section className="section-padding bg-section-alt">
        <div className="container-narrow">
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Continue a conhecer a CFA</h2>
            <p className="mt-3 text-muted-foreground">
              O I Workshop de Educação Fiscal e Cidadania Jovem é apenas uma das iniciativas da CFA.
              Explore o nosso trabalho, os nossos projectos e como estamos a promover uma nova geração
              de cidadãos mais conscientes e preparados para o desenvolvimento de Angola.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {internalLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="group rounded-xl border border-border bg-card p-5 hover:border-primary hover:shadow-md transition-all"
              >
                <p className="font-heading font-bold text-foreground group-hover:text-primary transition-colors">
                  {l.title}
                </p>
                <p className="text-sm text-muted-foreground mt-1">{l.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  Explorar <ArrowRight size={12} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default WorkshopEducacaoFiscal;