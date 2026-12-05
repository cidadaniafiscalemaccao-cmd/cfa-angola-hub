import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { COORDINATIONS, ORG_MEMBERS, getInitials, type OrgMember } from "@/data/organizational-structure";

const MemberCard = ({ member, hue, index }: { member: OrgMember; hue: string; index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-40px" }}
    transition={{ delay: index * 0.04, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    className="group relative rounded-xl border border-border bg-card p-4 hover:shadow-md hover:border-primary/40 transition-all"
  >
    <div className="flex items-start gap-3">
      <div
        className="shrink-0 flex items-center justify-center h-12 w-12 rounded-full font-heading font-bold text-primary-foreground text-sm ring-2 ring-background shadow-sm"
        style={{ background: hue }}
        aria-hidden
      >
        {getInitials(member.name)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <h4 className="font-heading font-bold text-foreground text-sm leading-tight">{member.name}</h4>
          {member.isCoordinator && (
            <span className="text-[10px] font-bold uppercase tracking-wide bg-primary/10 text-primary px-1.5 py-0.5 rounded">
              Coordenador
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-muted-foreground leading-snug">{member.role}</p>
      </div>
    </div>
  </motion.div>
);

const OrganizationalStructure = () => {
  const { t } = useTranslation();

  return (
    <section className="w-full max-w-6xl mx-auto mt-20 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-10"
      >
        <h2 className="font-heading text-2xl md:text-4xl font-bold text-foreground">
          {t("organigrama.structureTitle", "Estrutura Organizacional Actual")}
        </h2>
        <p className="mt-3 text-muted-foreground max-w-2xl mx-auto text-sm md:text-base">
          {t("organigrama.structureSubtitle", "Equipa institucional da CFA – Cidadania Fiscal em Acção, organizada por coordenação.")}
        </p>
        <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-accent" />
      </motion.div>

      <div className="space-y-10">
        {COORDINATIONS.map((coord) => {
          const members = ORG_MEMBERS.filter((m) => m.sigla === coord.sigla);
          if (members.length === 0) return null;
          return (
            <div key={coord.sigla}>
              <div className="flex items-center gap-3 mb-4">
                <span
                  className="inline-flex items-center justify-center rounded-md px-2.5 py-1 text-xs font-heading font-bold text-primary-foreground"
                  style={{ background: coord.hue }}
                >
                  {coord.sigla}
                </span>
                <h3 className="font-heading text-base md:text-lg font-bold text-foreground">
                  {coord.name}
                </h3>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {members.map((m, i) => (
                  <MemberCard key={m.name} member={m} hue={coord.hue} index={i} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default OrganizationalStructure;