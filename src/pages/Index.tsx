import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import Counter from "@/components/Counter";
import OlympiadsGallery from "@/components/OlympiadsGallery";
import SEOSchemas, { PageSEO } from "@/components/SEOSchemas";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BookOpen, Users, Award, Handshake, GraduationCap, Lightbulb, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import i18n from "@/i18n";
import heroBg from "@/assets/hero-bg.jpg";
import partnerAer from "@/assets/partner-aer.jpeg";
import TaxQuestPromoCard from "@/components/TaxQuestPromoCard";
import UsefulLinksGrid from "@/components/UsefulLinksGrid";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0, 0, 0.2, 1] as const },
  }),
};

const areaIcons = [GraduationCap, Users, BookOpen, Award, Handshake, Lightbulb];
const areaKeys = ["Education", "Mentoring", "Content", "Training", "Partnerships", "Wednesdays"];

const Index = () => {
  const { t } = useTranslation();

  const areas = areaKeys.map((key, i) => ({
    icon: areaIcons[i],
    title: t(`home.area${key}`),
    desc: t(`home.area${key}Desc`),
  }));

  const quotes = [
    { quote: t("home.quote1"), author: t("home.quote1Author") },
    { quote: t("home.quote2"), author: t("home.quote2Author") },
    { quote: t("home.quote3"), author: t("home.quote3Author") },
  ];

  const { data: featuredGallery = [] } = useQuery({
    queryKey: ["gallery-featured-preview"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gallery_items")
        .select("id, title, media_url, alt_text, category")
        .eq("featured", true)
        .order("sort_order")
        .limit(4);
      if (error) throw error;
      return data;
    },
  });

  const { data: counters = [] } = useQuery({
    queryKey: ["impact-counters"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("impact_counters")
        .select("*")
        .eq("visible", true)
        .order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  return (
    <Layout>
      <SEOSchemas />
      <TaxQuestPromoCard />
      <PageSEO
        title={t("home.seoTitle")}
        description={t("home.seoDesc")}
        path="/"
      />
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBg} alt="" className="w-full h-full object-cover" loading="eager" fetchPriority="high" sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy/90 via-navy/70 to-navy/40" />
        </div>
        <div className="relative container-narrow px-4 md:px-8 py-20">
          <motion.div initial="hidden" animate="visible" className="max-w-2xl">
            <motion.p custom={0} variants={fadeUp} className="text-sm uppercase tracking-widest mb-4 shimmer-text-hero" style={{ fontFamily: "'Agbalumo', cursive" }}>
              <motion.span
                className="inline-flex"
                initial="hidden"
                animate="visible"
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
              >
                {t("hero.badge").split("").map((char, i) => (
                  <motion.span
                    key={i}
                    variants={{
                      hidden: { opacity: 0, y: 20, rotateX: 90 },
                      visible: { opacity: 1, y: 0, rotateX: 0, transition: { type: "spring", stiffness: 300, damping: 15 } },
                    }}
                    className="inline-block"
                    style={{ whiteSpace: char === " " ? "pre" : undefined }}
                  >
                    {char}
                  </motion.span>
                ))}
              </motion.span>
            </motion.p>
            <motion.h1 custom={1} variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground leading-tight">
              {t("hero.title")}
            </motion.h1>
            <motion.p custom={2} variants={fadeUp} className="mt-6 text-lg md:text-xl text-primary-foreground/80 leading-relaxed">
              {t("hero.subtitle")}
            </motion.p>
            <motion.div custom={3} variants={fadeUp} className="mt-8 flex flex-wrap gap-4">
              <Link to="/blog" className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground hover:bg-accent/90 transition-colors shadow-lg">
                {t("hero.blog")}
              </Link>
              <Link to="/apoie" className="inline-flex items-center gap-2 rounded-lg border-2 border-primary-foreground/30 px-6 py-3 font-semibold text-primary-foreground hover:bg-primary-foreground/10 transition-colors">
                {t("hero.partner")}
              </Link>
              <Link to="/contacto" className="inline-flex items-center gap-2 rounded-lg border-2 border-primary-foreground/30 px-6 py-3 font-semibold text-primary-foreground hover:bg-primary-foreground/10 transition-colors">
                {t("hero.volunteer")}
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Impact counters */}
      {counters.length > 0 && (
        <Section alt>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {counters.map((c, i) => {
              const lang = i18n.language;
              const label = (lang === "en" && c.label_en) ? c.label_en : (lang === "fr" && c.label_fr) ? c.label_fr : c.label;
              return <Counter key={c.id} end={c.value} suffix={c.suffix} label={label} index={i} />;
            })}
          </div>
        </Section>
      )}

      {/* Areas of action */}
      <Section>
        <SectionHeader title={t("home.areasTitle")} subtitle={t("home.areasSubtitle")} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {areas.map(({ icon: Icon, title, desc }, i) => (
            <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.4 }} className="group rounded-xl border border-border bg-card p-6 hover:shadow-lg hover:border-primary/20 transition-all">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Icon size={24} className="text-primary group-hover:text-primary-foreground transition-colors" />
              </div>
              <h3 className="font-heading text-lg font-bold text-foreground mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link to="/areas" className="inline-flex items-center gap-2 text-primary font-semibold hover:underline">
            {t("home.viewAllAreas")}
          </Link>
        </div>
      </Section>

      {/* TaxQuest */}
      <Section alt>
        <div className="flex flex-col md:flex-row items-center gap-8 max-w-3xl mx-auto">
          <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <GraduationCap size={32} className="text-primary" />
          </div>
          <div className="text-center md:text-left flex-1">
            <h3 className="font-heading text-xl font-bold text-foreground mb-2">{t("home.taxquestTitle")}</h3>
            <p className="text-muted-foreground text-sm leading-relaxed mb-4">{t("home.taxquestDesc")}</p>
            <Link to="/tax-quest" className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
              {t("home.taxquestCta")} <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </Section>

      {/* Olympiads Results */}
      <Section alt>
        <SectionHeader title={t("home.olympiadsTitle")} subtitle={t("home.olympiadsSubtitle")} />
        <OlympiadsGallery />
      </Section>

      {/* Useful tax links */}
      <Section>
        <SectionHeader title={t("home.linksTitle")} subtitle={t("home.linksSubtitle")} />
        <UsefulLinksGrid featuredOnly />
        <div className="text-center mt-10">
          <Link to="/links-uteis" className="inline-flex items-center gap-2 text-primary font-semibold hover:underline">
            {t("home.linksCta")}
          </Link>
        </div>
      </Section>

      {/* Partner */}
      <Section>
        <SectionHeader title={t("home.partnerTitle")} />
        <div className="flex justify-center">
          <div className="rounded-xl border border-border bg-card p-8 inline-flex items-center gap-4">
            <img src={partnerAer} alt="Academia Educa & Realiza" className="h-20 w-20 object-contain rounded-full" />
            <div>
              <h3 className="font-heading text-lg font-bold text-foreground">Academia Educa & Realiza</h3>
              <p className="text-sm text-muted-foreground">{t("home.partnerTitle")}</p>
            </div>
          </div>
        </div>
      </Section>

      {/* Gallery Preview */}
      {featuredGallery.length > 0 && (
        <Section>
          <SectionHeader title={t("home.galleryTitle")} subtitle={t("home.gallerySubtitle")} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredGallery.map((item) => (
              <Link key={item.id} to="/galeria" className="group rounded-xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-lg transition-shadow">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={item.media_url} alt={item.alt_text || item.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <h3 className="font-heading text-sm font-bold text-background">{item.title}</h3>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/galeria" className="inline-flex items-center gap-2 text-primary font-semibold hover:underline">
              {t("home.viewGallery")}
            </Link>
          </div>
        </Section>
      )}

      {/* Social Proof */}
      <Section alt>
        <SectionHeader title={t("home.testimonialsTitle")} subtitle={t("home.testimonialsSubtitle")} />
        <div className="grid md:grid-cols-3 gap-6">
          {quotes.map((item, i) => (
            <motion.blockquote key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="rounded-xl border border-border bg-card p-6 relative">
              <div className="text-accent text-5xl font-heading absolute -top-3 left-4">"</div>
              <p className="text-muted-foreground italic leading-relaxed mt-4">{item.quote}</p>
              <footer className="mt-4 text-sm font-semibold text-foreground">— {item.author}</footer>
            </motion.blockquote>
          ))}
        </div>
      </Section>

      {/* Final CTA */}
      <Section>
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("home.ctaTitle")}
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            {t("home.ctaSubtitle")}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/apoie" className="rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-lg">
              {t("home.ctaPartner")}
            </Link>
            <Link to="/apoie" className="rounded-lg bg-secondary px-6 py-3 font-semibold text-secondary-foreground hover:bg-secondary/90 transition-colors shadow-lg">
              {t("home.ctaVolunteer")}
            </Link>
            <Link to="/contacto" className="rounded-lg border-2 border-primary px-6 py-3 font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-colors">
              {t("home.ctaContact")}
            </Link>
          </div>
        </div>
      </Section>
    </Layout>
  );
};

export default Index;
