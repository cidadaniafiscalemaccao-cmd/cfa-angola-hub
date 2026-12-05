import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { useTranslation } from "react-i18next";

const TermsOfUse = () => {
  const { t } = useTranslation();

  return (
    <Layout>
      <Section>
        <SectionHeader as="h1" title={t("terms.title")} subtitle={t("terms.subtitle")} />
        <div className="prose prose-sm max-w-3xl mx-auto text-muted-foreground">
          <p className="text-xs text-muted-foreground mb-8">{t("terms.lastUpdate")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("terms.acceptTitle")}</h3>
          <p>{t("terms.acceptDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("terms.ipTitle")}</h3>
          <p>{t("terms.ipDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("terms.useTitle")}</h3>
          <p>{t("terms.useDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("terms.linksTitle")}</h3>
          <p>{t("terms.linksDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("terms.liabilityTitle")}</h3>
          <p>{t("terms.liabilityDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("terms.changesTitle")}</h3>
          <p>{t("terms.changesDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("terms.lawTitle")}</h3>
          <p>{t("terms.lawDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("terms.contactTitle")}</h3>
          <p>{t("terms.contactDesc")} <a href="mailto:cidadaniafiscalemaccao@gmail.com" className="text-primary hover:underline">cidadaniafiscalemaccao@gmail.com</a></p>
        </div>
      </Section>
    </Layout>
  );
};

export default TermsOfUse;
