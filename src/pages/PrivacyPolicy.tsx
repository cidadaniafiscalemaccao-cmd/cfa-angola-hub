import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { useTranslation } from "react-i18next";

const PrivacyPolicy = () => {
  const { t } = useTranslation();

  return (
    <Layout>
      <Section>
        <SectionHeader as="h1" title={t("privacy.title")} subtitle={t("privacy.subtitle")} />
        <div className="prose prose-sm max-w-3xl mx-auto text-muted-foreground">
          <p className="text-xs text-muted-foreground mb-8">{t("privacy.lastUpdate")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("privacy.responsibleTitle")}</h3>
          <p>{t("privacy.responsibleDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("privacy.collectedTitle")}</h3>
          <p>{t("privacy.collectedDesc")}</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>{t("privacy.collectedContact")}</li>
            <li>{t("privacy.collectedNewsletter")}</li>
            <li>{t("privacy.collectedNavigation")}</li>
          </ul>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("privacy.purposeTitle")}</h3>
          <p>{t("privacy.purposeDesc")}</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>{t("privacy.purposeRespond")}</li>
            <li>{t("privacy.purposeNews")}</li>
            <li>{t("privacy.purposeImprove")}</li>
          </ul>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("privacy.legalTitle")}</h3>
          <p>{t("privacy.legalDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("privacy.retentionTitle")}</h3>
          <p>{t("privacy.retentionDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("privacy.rightsTitle")}</h3>
          <p>{t("privacy.rightsDesc")} <a href="mailto:cidadaniafiscalemaccao@gmail.com" className="text-primary hover:underline">cidadaniafiscalemaccao@gmail.com</a></p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("privacy.securityTitle")}</h3>
          <p>{t("privacy.securityDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("privacy.contactTitle")}</h3>
          <p>{t("privacy.contactDesc")} <a href="mailto:cidadaniafiscalemaccao@gmail.com" className="text-primary hover:underline">cidadaniafiscalemaccao@gmail.com</a></p>
        </div>
      </Section>
    </Layout>
  );
};

export default PrivacyPolicy;
