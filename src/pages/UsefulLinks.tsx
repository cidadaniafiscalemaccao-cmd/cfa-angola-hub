import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowRight, Info } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import UsefulLinksGrid from "@/components/UsefulLinksGrid";
import { PageSEO, BASE } from "@/components/SEOSchemas";
import { usefulLinks } from "@/data/useful-links";

const UsefulLinksPage = () => {
  const { t } = useTranslation();

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t("usefulLinks.h1"),
    description: t("usefulLinks.seoDesc"),
    itemListElement: usefulLinks.map((l, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: l.title,
      url: l.href,
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "CFA Angola", item: `${BASE}/` },
      { "@type": "ListItem", position: 2, name: t("usefulLinks.h1"), item: `${BASE}/links-uteis` },
    ],
  };

  return (
    <Layout>
      <PageSEO
        title={t("usefulLinks.seoTitle")}
        description={t("usefulLinks.seoDesc")}
        path="/links-uteis"
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(itemListSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      <Section>
        <SectionHeader as="h1" title={t("usefulLinks.h1")} subtitle={t("usefulLinks.intro")} />

        <div className="mb-12">
          <h2 className="font-heading text-2xl font-bold text-foreground">
            {t("usefulLinks.catLegislation")}
          </h2>
          <p className="mt-2 mb-6 max-w-2xl text-muted-foreground">
            {t("usefulLinks.catLegislationDesc")}
          </p>
          <UsefulLinksGrid category="legislation" />
        </div>

        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            {t("usefulLinks.catInstitutions")}
          </h2>
          <p className="mt-2 mb-6 max-w-2xl text-muted-foreground">
            {t("usefulLinks.catInstitutionsDesc")}
          </p>
          <UsefulLinksGrid category="institutions" />
        </div>

        <div className="mt-12 flex items-start gap-3 rounded-xl border border-border bg-muted/50 p-5">
          <Info size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t("usefulLinks.disclaimer")}
          </p>
        </div>
      </Section>

      <Section alt>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-2xl font-bold text-foreground md:text-3xl">
            {t("usefulLinks.ctaTitle")}
          </h2>
          <p className="mt-4 text-muted-foreground">{t("usefulLinks.ctaDesc")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/conteudo"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {t("usefulLinks.ctaContent")} <ArrowRight size={16} />
            </Link>
            <Link
              to="/faq"
              className="inline-flex items-center gap-2 rounded-lg border-2 border-primary px-6 py-3 font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              {t("usefulLinks.ctaFaq")}
            </Link>
          </div>
        </div>
      </Section>
    </Layout>
  );
};

export default UsefulLinksPage;
