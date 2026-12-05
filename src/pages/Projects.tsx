import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { PageSEO } from "@/components/SEOSchemas";
import { motion } from "framer-motion";
import { MapPin, Award, Calendar } from "lucide-react";
import { useTranslation } from "react-i18next";

const projectIcons = [Award, MapPin, Calendar];
const projectKeys = ["olympiads", "tour", "wednesdays"];

const Projects = () => {
  const { t } = useTranslation();

  const projects = projectKeys.map((key, i) => ({
    icon: projectIcons[i],
    title: t(`projects.${key}`),
    status: t("projects.active"),
    desc: t(`projects.${key}Desc`),
  }));

  return (
    <Layout>
      <PageSEO title={t("projects.seoTitle")} description={t("projects.seoDesc")} path="/projectos" />
      <Section>
        <SectionHeader as="h1" title={t("projects.title")} subtitle={t("projects.subtitle")} />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(({ icon: Icon, title, status, desc }, i) => (
            <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="rounded-xl border border-border bg-card p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <Icon size={28} className="text-primary" />
                <span className="text-xs font-semibold bg-secondary/20 text-secondary px-3 py-1 rounded-full">{status}</span>
              </div>
              <h3 className="font-heading text-lg font-bold text-foreground mb-3">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </Section>
    </Layout>
  );
};

export default Projects;
