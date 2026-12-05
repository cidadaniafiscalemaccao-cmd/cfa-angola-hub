import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { PageSEO } from "@/components/SEOSchemas";
import { 
  Shield, FileText, Users, Scale, Calendar, Download, 
  CheckCircle, Clock, AlertCircle, Building, Eye, 
  Mail, ExternalLink, Award, Heart, Gavel, UserCheck
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const categoryIcons: Record<string, typeof FileText> = {
  activity_report: FileText,
  financial_report: Building,
  statutes: Gavel,
  minutes: Users,
  policy: Shield,
};

const statusConfig = {
  available: { icon: CheckCircle, color: "text-green-600", bg: "bg-green-100", label: "available" },
  pending: { icon: Clock, color: "text-amber-600", bg: "bg-amber-100", label: "pending" },
  planned: { icon: AlertCircle, color: "text-muted-foreground", bg: "bg-muted", label: "planned" },
};

const Transparency = () => {
  const { t, i18n } = useTranslation();
  const prefersReducedMotion = useReducedMotion();

  const { data: documents = [] } = useQuery({
    queryKey: ["transparency-documents"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transparency_documents")
        .select("*")
        .order("year", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const getLocalizedTitle = (doc: any) => {
    if (i18n.language === "en" && doc.title_en) return doc.title_en;
    if (i18n.language === "fr" && doc.title_fr) return doc.title_fr;
    return doc.title;
  };

  const getLocalizedDescription = (doc: any) => {
    if (i18n.language === "en" && doc.description_en) return doc.description_en;
    if (i18n.language === "fr" && doc.description_fr) return doc.description_fr;
    return doc.description;
  };

  const fadeIn = prefersReducedMotion ? {} : {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.5 },
  };

  const stagger = prefersReducedMotion ? {} : {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
  };

  return (
    <Layout>
      <PageSEO 
        title={t("transparency.seoTitle")} 
        description={t("transparency.seoDesc")} 
        path="/transparencia" 
      />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/5 via-background to-primary/10 py-16 md:py-24">
        <div className="container-narrow text-center">
          <motion.div {...fadeIn}>
            <Badge variant="outline" className="mb-4 text-primary border-primary">
              <Shield size={14} className="mr-1" />
              {t("transparency.badge", "ONG em Processo de Legalização")}
            </Badge>
            <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-4">
              {t("transparency.heroTitle", "Compromisso com a Transparência")}
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-6">
              {t("transparency.heroSubtitle", "Prestação de contas clara e acessível para todos os nossos parceiros, beneficiários e público em geral.")}
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Calendar size={16} />
              <span>{t("transparency.lastUpdate")}</span>
            </div>
          </motion.div>
        </div>
      </section>

      <Section>
        {/* Legal Identity Section */}
        <motion.div {...fadeIn} className="mb-16">
          <h2 className="font-heading text-2xl font-bold text-foreground text-center mb-8">
            {t("transparency.legalTitle", "Identidade Jurídica")}
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { key: "nonprofit", icon: Heart },
              { key: "legalization", icon: Gavel },
              { key: "governance", icon: Users },
              { key: "ethics", icon: Scale },
            ].map(({ key, icon: Icon }, index) => (
              <motion.div
                key={key}
                {...stagger}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full hover:shadow-md transition-shadow border-border">
                  <CardHeader className="pb-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                      <Icon size={24} className="text-primary" />
                    </div>
                    <CardTitle className="text-base font-bold">
                      {t(`transparency.${key}`)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {t(`transparency.${key}Desc`)}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Legalization Timeline */}
        <motion.div {...fadeIn} className="mb-16">
          <h2 className="font-heading text-2xl font-bold text-foreground text-center mb-8">
            {t("transparency.timelineTitle", "Processo de Legalização")}
          </h2>
          <div className="max-w-3xl mx-auto">
            <div className="relative">
              <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-border md:-translate-x-1/2" />
              {[
                { step: 1, status: "done", title: t("transparency.step1", "Constituição Informal"), desc: t("transparency.step1Desc", "Formação do grupo fundador e início das actividades") },
                { step: 2, status: "done", title: t("transparency.step2", "Definição de Estatutos"), desc: t("transparency.step2Desc", "Elaboração dos estatutos e regulamentos internos") },
                { step: 3, status: "current", title: t("transparency.step3", "Registo Legal"), desc: t("transparency.step3Desc", "Processo de registo junto das autoridades competentes") },
                { step: 4, status: "pending", title: t("transparency.step4", "Reconhecimento Oficial"), desc: t("transparency.step4Desc", "Obtenção de NIF e reconhecimento como ONG") },
              ].map((item, index) => (
                <div key={item.step} className={`relative flex items-start gap-4 md:gap-8 mb-8 ${index % 2 === 1 ? 'md:flex-row-reverse' : ''}`}>
                  <div className={`flex-1 ${index % 2 === 1 ? 'md:text-right' : ''}`}>
                    <Card className={`${item.status === 'current' ? 'border-primary shadow-md' : ''}`}>
                      <CardContent className="p-4">
                        <div className={`flex items-center gap-2 mb-2 ${index % 2 === 1 ? 'md:justify-end' : ''}`}>
                          {item.status === 'done' && <CheckCircle size={16} className="text-green-600" />}
                          {item.status === 'current' && <Clock size={16} className="text-primary animate-pulse" />}
                          {item.status === 'pending' && <AlertCircle size={16} className="text-muted-foreground" />}
                          <span className="font-semibold text-sm">{item.title}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{item.desc}</p>
                      </CardContent>
                    </Card>
                  </div>
                  <div className="absolute left-4 md:left-1/2 w-8 h-8 rounded-full bg-card border-2 border-primary flex items-center justify-center -translate-x-1/2 z-10">
                    <span className="text-xs font-bold text-primary">{item.step}</span>
                  </div>
                  <div className="flex-1 hidden md:block" />
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Governance Bodies */}
        <motion.div {...fadeIn} className="mb-16">
          <h2 className="font-heading text-2xl font-bold text-foreground text-center mb-2">
            {t("transparency.bodiesTitle")}
          </h2>
          <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
            {t("transparency.bodiesSubtitle", "Estrutura de governação que assegura transparência e responsabilização.")}
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {["assembly", "fiscal", "executive"].map((key, index) => (
              <motion.div key={key} {...stagger} transition={{ delay: index * 0.1 }}>
                <Card className="h-full text-center hover:shadow-md transition-shadow group">
                  <CardHeader>
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                      <UserCheck size={28} className="text-primary" />
                    </div>
                    <CardTitle className="text-lg">{t(`transparency.body_${key}`)}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{t(`transparency.body_${key}_desc`)}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-6">
            <Button variant="outline" asChild>
              <Link to="/organigrama">
                <Eye size={16} className="mr-2" />
                {t("transparency.viewOrg", "Ver Organigrama Completo")}
              </Link>
            </Button>
          </div>
        </motion.div>

        {/* Transparency Declaration */}
        <motion.div {...fadeIn} className="mb-16">
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
                <Award size={32} className="text-primary" />
              </div>
              <h3 className="font-heading text-xl font-bold text-foreground mb-4">
                {t("transparency.declarationTitle")}
              </h3>
              <p className="text-muted-foreground leading-relaxed max-w-3xl mx-auto">
                {t("transparency.declarationText")}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Documents Repository */}
        <motion.div {...fadeIn} className="mb-16">
          <h2 className="font-heading text-2xl font-bold text-foreground text-center mb-2">
            {t("transparency.documentsTitle", "Documentos e Relatórios")}
          </h2>
          <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
            {t("transparency.documentsSubtitle", "Aceda aos relatórios de actividades, documentos financeiros e estatutos da organização.")}
          </p>

          {documents.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc) => {
                const CategoryIcon = categoryIcons[doc.category] || FileText;
                const status = statusConfig[doc.status as keyof typeof statusConfig] || statusConfig.pending;
                const StatusIcon = status.icon;

                return (
                  <Card key={doc.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                          <CategoryIcon size={20} className="text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-sm truncate">{getLocalizedTitle(doc)}</h4>
                            {doc.year && (
                              <Badge variant="secondary" className="text-xs shrink-0">
                                {doc.year}
                              </Badge>
                            )}
                          </div>
                          {getLocalizedDescription(doc) && (
                            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                              {getLocalizedDescription(doc)}
                            </p>
                          )}
                          <div className="flex items-center justify-between">
                            <div className={`flex items-center gap-1 text-xs ${status.color}`}>
                              <StatusIcon size={12} />
                              <span>{t(`transparency.status_${status.label}`, status.label)}</span>
                            </div>
                            {doc.status === "available" && doc.file_url ? (
                              <Button size="sm" variant="ghost" className="h-7 px-2" asChild>
                                <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                                  <Download size={14} className="mr-1" />
                                  {t("resources.download")}
                                </a>
                              </Button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <FileText size={24} className="text-muted-foreground" />
                </div>
                <h4 className="font-semibold mb-2">{t("transparency.noDocuments", "Documentos em Preparação")}</h4>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  {t("transparency.noDocumentsDesc", "Estamos a preparar os nossos relatórios e documentos oficiais. Brevemente estarão disponíveis para consulta pública.")}
                </p>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Ethics & Conduct */}
        <motion.div {...fadeIn} className="mb-16">
          <h2 className="font-heading text-2xl font-bold text-foreground text-center mb-8">
            {t("transparency.ethicsTitle", "Ética e Conduta")}
          </h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[
              { key: "integrity", icon: Shield, desc: t("transparency.ethicsIntegrity", "Actuamos com honestidade e rectidão em todas as actividades.") },
              { key: "accountability", icon: Eye, desc: t("transparency.ethicsAccountability", "Prestamos contas claras a parceiros e beneficiários.") },
              { key: "respect", icon: Heart, desc: t("transparency.ethicsRespect", "Respeitamos a dignidade e os direitos de todos os envolvidos.") },
              { key: "excellence", icon: Award, desc: t("transparency.ethicsExcellence", "Procuramos a excelência em todos os programas e actividades.") },
            ].map(({ key, icon: Icon, desc }) => (
              <div key={key} className="flex items-start gap-4 p-4 rounded-lg bg-card border border-border">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon size={20} className="text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">{t(`transparency.ethicsPrinciple_${key}`, key)}</h4>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Transparency Portal Link */}
        <motion.div {...fadeIn} className="mb-12">
          <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border-primary/20">
            <CardContent className="p-8 text-center">
              <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <Eye size={28} className="text-primary" />
              </div>
              <h3 className="font-heading text-xl font-bold text-foreground mb-3">
                {t("transparency.portalTitle", "Portal de Transparência")}
              </h3>
              <p className="text-muted-foreground text-sm mb-6 max-w-2xl mx-auto">
                {t("transparency.portalDesc", "Aceda ao nosso portal dedicado para consulta detalhada de dados financeiros, relatórios e informação institucional.")}
              </p>
              <Button asChild size="lg">
                <a href="https://cfa-accao-visao.lovable.app/auth" target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={18} className="mr-2" />
                  {t("transparency.accessPortal", "Aceder ao Portal")}
                </a>
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Contact & Suggestions */}
        <motion.div {...fadeIn} className="mb-12">
          <Card className="bg-section-alt border-border">
            <CardContent className="p-8 text-center">
              <h3 className="font-heading text-xl font-bold text-foreground mb-3">
                {t("transparency.contactTitle", "Canal de Comunicação")}
              </h3>
              <p className="text-muted-foreground text-sm mb-6 max-w-2xl mx-auto">
                {t("transparency.contactDesc", "Para questões, sugestões ou denúncias relacionadas com a transparência da organização, utilize os canais abaixo.")}
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button asChild>
                  <a href="mailto:cidadaniafiscalemaccao@gmail.com">
                    <Mail size={16} className="mr-2" />
                    {t("transparency.emailUs", "Enviar Email")}
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/contacto">
                    {t("transparency.contactPage", "Página de Contacto")}
                    <ExternalLink size={14} className="ml-2" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Legal Links */}
        <div className="flex flex-wrap justify-center gap-4 text-sm border-t border-border pt-8">
          <Link to="/privacidade" className="text-primary hover:underline">{t("footer.privacy")}</Link>
          <span className="text-border">|</span>
          <Link to="/cookies" className="text-primary hover:underline">{t("footer.cookies")}</Link>
          <span className="text-border">|</span>
          <Link to="/termos" className="text-primary hover:underline">{t("footer.terms")}</Link>
          <span className="text-border">|</span>
          <Link to="/faq" className="text-primary hover:underline">{t("nav.faq", "FAQ")}</Link>
        </div>
      </Section>
    </Layout>
  );
};

export default Transparency;
