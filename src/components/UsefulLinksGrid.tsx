import { motion } from "framer-motion";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usefulLinks, type UsefulLink } from "@/data/useful-links";

interface UsefulLinksGridProps {
  /** Limit to the highlighted links (used on the home page). */
  featuredOnly?: boolean;
  /** Filter by category. */
  category?: UsefulLink["category"];
  columns?: 2 | 3;
}

const UsefulLinksGrid = ({ featuredOnly = false, category, columns = 3 }: UsefulLinksGridProps) => {
  const { t } = useTranslation();

  const items = usefulLinks
    .filter((l) => (featuredOnly ? l.featured : true))
    .filter((l) => (category ? l.category === category : true));

  return (
    <div className={`grid gap-6 sm:grid-cols-2 ${columns === 3 ? "lg:grid-cols-3" : ""}`}>
      {items.map(({ id, title, href, domain, icon: Icon, subLinks }, i) => (
        <motion.div
          key={id}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ delay: i * 0.07, duration: 0.45 }}
          className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl focus-within:ring-2 focus-within:ring-primary"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-secondary to-accent opacity-70 transition-opacity group-hover:opacity-100" />
          <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/5 transition-transform duration-500 group-hover:scale-150" />

          <div className="relative flex items-start justify-between gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon size={22} />
            </span>
            <ArrowUpRight
              size={18}
              className="text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </div>

          <h3 className="relative mt-5 font-heading text-lg font-bold text-foreground">
            <a href={href} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 focus:outline-none">
              {title}
              <span className="sr-only"> ({t("usefulLinks.opensNewTab")})</span>
            </a>
          </h3>
          <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">
            {t(`usefulLinks.items.${id}`)}
          </p>
          {subLinks?.length ? (
            <div className="relative z-10 mt-4 flex flex-wrap gap-2">
              {subLinks.map((s) => (
                <a
                  key={s.href}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {s.label} <ExternalLink size={11} aria-hidden="true" />
                </a>
              ))}
            </div>
          ) : null}
          <span className="relative mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-primary">
            {domain} <ExternalLink size={12} aria-hidden="true" />
          </span>
        </motion.div>
      ))}
    </div>
  );
};

export default UsefulLinksGrid;
