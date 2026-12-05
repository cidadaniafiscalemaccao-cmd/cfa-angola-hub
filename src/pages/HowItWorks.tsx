import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { PageSEO } from "@/components/SEOSchemas";
import { motion } from "framer-motion";
import { Search, BookOpen, Users, Trophy, Award } from "lucide-react";
import { useTranslation } from "react-i18next";

const stepIcons = [Search, BookOpen, Users, Trophy, Award];
const stepKeys = ["identify", "training", "mentoring", "competition", "recognition"];

const HowItWorks = () => {
  const { t } = useTranslation();

  const steps = stepKeys.map((key, i) => ({
    icon: stepIcons[i],
    title: t(`howItWorks.${key}`),
    desc: t(`howItWorks.${key}Desc`),
  }));

  return (
    <Layout>
      <PageSEO title={t("howItWorks.seoTitle")} description={t("howItWorks.seoDesc")} path="/como-funciona" />
      <Section>
        <SectionHeader as="h1" title={t("howItWorks.title")} subtitle={t("howItWorks.subtitle")} />
        <div className="max-w-3xl mx-auto">
          {steps.map(({ icon: Icon, title, desc }, i) => (
            <motion.div key={title} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.4 }} className="relative flex gap-6 pb-12 last:pb-0">
              {i < steps.length - 1 && <div className="absolute left-6 top-14 w-0.5 h-[calc(100%-3.5rem)] bg-border" />}
              <div className="relative z-10 w-12 h-12 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center">
                <Icon size={24} className="text-primary" />
              </div>
              <div className="flex-1 rounded-xl border border-border bg-card p-6">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-bold text-primary bg-primary/10 rounded-full w-6 h-6 flex items-center justify-center">{i + 1}</span>
                  <h3 className="font-heading text-lg font-bold text-foreground">{title}</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>
    </Layout>
  );
};

export default HowItWorks;
