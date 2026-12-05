import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Helmet } from "react-helmet-async";
import { PageSEO } from "@/components/SEOSchemas";
import { useTranslation } from "react-i18next";

const faqKeys = ["whatIsCfa", "whoCanParticipate", "howToPartner", "isLegal", "howToSupport"];

const FAQ = () => {
  const { t } = useTranslation();

  const faqs = faqKeys.map((key) => ({
    q: t(`faq.${key}Q`),
    a: t(`faq.${key}A`),
  }));

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <Layout>
      <PageSEO
        title={t("faq.seoTitle")}
        description={t("faq.seoDesc")}
        path="/faq"
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>
      <Section>
        <SectionHeader as="h1" title={t("faq.title")} subtitle={t("faq.subtitle")} />
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left text-foreground">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Section>
    </Layout>
  );
};

export default FAQ;
