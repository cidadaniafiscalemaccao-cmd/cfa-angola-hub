import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import Counter from "@/components/Counter";
import { PageSEO } from "@/components/SEOSchemas";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";
import i18n from "@/i18n";

const Impact = () => {
  const { t } = useTranslation();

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
      <PageSEO title={t("impact.seoTitle")} description={t("impact.seoDesc")} path="/impacto" />
      <Section>
        <SectionHeader as="h1" title={t("impact.title")} subtitle={t("impact.subtitle")} />
        {counters.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {counters.map((c, i) => {
              const lang = i18n.language;
              const label = (lang === "en" && c.label_en) ? c.label_en : (lang === "fr" && c.label_fr) ? c.label_fr : c.label;
              return <Counter key={c.id} end={c.value} suffix={c.suffix} label={label} index={i} />;
            })}
          </div>
        )}
      </Section>

      <Section alt>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-heading text-3xl font-bold text-foreground mb-6">{t("impact.transformTitle")}</h2>
          <p className="text-lg text-muted-foreground leading-relaxed">{t("impact.transformDesc")}</p>
        </div>
      </Section>
    </Layout>
  );
};

export default Impact;
