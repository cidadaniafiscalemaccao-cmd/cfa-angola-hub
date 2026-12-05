import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { useTranslation } from "react-i18next";

const CookiePolicy = () => {
  const { t } = useTranslation();

  return (
    <Layout>
      <Section>
        <SectionHeader as="h1" title={t("cookies.title")} subtitle={t("cookies.subtitle")} />
        <div className="prose prose-sm max-w-3xl mx-auto text-muted-foreground">
          <p className="text-xs text-muted-foreground mb-8">{t("cookies.lastUpdate")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("cookies.whatTitle")}</h3>
          <p>{t("cookies.whatDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("cookies.usedTitle")}</h3>
          <p>{t("cookies.usedDesc")}</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li><strong>{t("cookies.usedSession")}</strong></li>
            <li><strong>{t("cookies.usedAuth")}</strong></li>
          </ul>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("cookies.thirdTitle")}</h3>
          <p>{t("cookies.thirdDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("cookies.manageTitle")}</h3>
          <p>{t("cookies.manageDesc")}</p>

          <h3 className="font-heading text-lg font-bold text-foreground mt-8 mb-3">{t("cookies.contactTitle")}</h3>
          <p>{t("cookies.contactDesc")} <a href="mailto:cidadaniafiscalemaccao@gmail.com" className="text-primary hover:underline">cidadaniafiscalemaccao@gmail.com</a></p>
        </div>
      </Section>
    </Layout>
  );
};

export default CookiePolicy;
