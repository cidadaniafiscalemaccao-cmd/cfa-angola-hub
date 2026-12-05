import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { PageSEO } from "@/components/SEOSchemas";
import { Image, FileText, Presentation, Download, Clock } from "lucide-react";
import { useTranslation } from "react-i18next";

const resourceIcons = [Image, FileText, Presentation];
const resourceKeys = ["logo", "brandManual", "presentation"];

const Resources = () => {
  const { t } = useTranslation();

  const resources = resourceKeys.map((key, i) => ({
    icon: resourceIcons[i],
    title: t(`resources.${key}`),
    format: key === "logo" ? "PNG" : "PDF",
    size: key === "logo" ? "~50 KB" : "—",
    available: key === "logo",
    href: key === "logo" ? "/images/cfa-logo.png" : "#",
    desc: t(`resources.${key}Desc`),
  }));

  return (
    <Layout>
      <PageSEO title={t("resources.seoTitle")} description={t("resources.seoDesc")} path="/recursos" />
      <Section>
        <SectionHeader as="h1" title={t("resources.title")} subtitle={t("resources.subtitle")} />
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {resources.map(({ icon: Icon, title, format, size, available, href, desc }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-6 flex flex-col">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Icon size={24} className="text-primary" />
              </div>
              <h3 className="font-heading text-lg font-bold text-foreground mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-1">{desc}</p>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs font-semibold bg-muted text-muted-foreground px-2 py-0.5 rounded">{format}</span>
                <span className="text-xs text-muted-foreground">{size}</span>
              </div>
              {available ? (
                <a href={href} download className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
                  <Download size={16} />
                  {t("resources.download")}
                </a>
              ) : (
                <div className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm text-muted-foreground">
                  <Clock size={16} />
                  {t("resources.pending")}
                </div>
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground text-center mt-8 max-w-xl mx-auto">{t("resources.disclaimer")}</p>
      </Section>
    </Layout>
  );
};

export default Resources;
