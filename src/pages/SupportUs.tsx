import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { PageSEO } from "@/components/SEOSchemas";
import { Handshake, Heart, Wrench } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const optionIcons = [Handshake, Heart, Wrench];
const optionKeys = ["partnerships", "volunteering", "technical"];

const SupportUs = () => {
  const { t } = useTranslation();

  const options = optionKeys.map((key, i) => ({
    icon: optionIcons[i],
    title: t(`supportUs.${key}`),
    desc: t(`supportUs.${key}Desc`),
  }));

  return (
    <Layout>
      <PageSEO title={t("supportUs.seoTitle")} description={t("supportUs.seoDesc")} path="/apoie" />
      <Section>
        <SectionHeader as="h1" title={t("supportUs.title")} subtitle={t("supportUs.subtitle")} />
        <div className="grid md:grid-cols-3 gap-6">
          {options.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-8 text-center hover:shadow-lg transition-shadow">
              <Icon className="mx-auto mb-4 text-accent" size={40} />
              <h3 className="font-heading text-xl font-bold text-foreground mb-3">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">{desc}</p>
              <Link to="/contacto" className="inline-flex items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
                {t("supportUs.learnMore")}
              </Link>
            </div>
          ))}
        </div>
      </Section>
    </Layout>
  );
};

export default SupportUs;
