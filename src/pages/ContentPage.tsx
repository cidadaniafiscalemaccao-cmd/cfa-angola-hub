import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { PageSEO } from "@/components/SEOSchemas";
import { FileText, Video, BookOpen, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const cardIcons = [FileText, Video, BookOpen];
const cardKeys = ["articles", "videos", "materials"];

const ContentPage = () => {
  const { t } = useTranslation();

  const contentCards = cardKeys.map((key, i) => ({
    icon: cardIcons[i],
    title: t(`content.${key}`),
    desc: t(`content.${key}Desc`),
  }));

  return (
    <Layout>
      <PageSEO title={t("content.seoTitle")} description={t("content.seoDesc")} path="/conteudo" />
      <Section>
        <SectionHeader as="h1" title={t("content.title")} subtitle={t("content.subtitle")} />
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {contentCards.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-6">
              <Icon size={28} className="text-primary mb-4" />
              <h3 className="font-heading text-lg font-bold text-foreground mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center rounded-xl border border-border bg-section-alt p-8">
          <div className="mb-8 rounded-xl border border-border bg-card p-6 text-left">
            <h2 className="font-heading text-xl font-bold text-foreground mb-2">Guia Completo sobre o IVA em Angola</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Como funciona o IVA, taxas em vigor, isenções e o impacto no consumidor angolano.
            </p>
            <Link to="/conteudo/guia-iva" className="inline-flex items-center gap-2 text-primary font-semibold hover:underline">
              Ler o guia <ArrowRight size={14} />
            </Link>
          </div>
          <h3 className="font-heading text-2xl font-bold text-foreground mb-3">{t("content.blogTitle")}</h3>
          <p className="text-muted-foreground mb-6">{t("content.blogDesc")}</p>
          <Link to="/blog" className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground hover:bg-accent/90 transition-colors">
            {t("content.blogCta")}
          </Link>
        </div>
      </Section>
    </Layout>
  );
};

export default ContentPage;
