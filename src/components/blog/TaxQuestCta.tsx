import { ExternalLink, Gamepad2 } from "lucide-react";
import { TAXQUEST_URL } from "@/lib/blog";

/** Contextual bridge to the independent TaxQuest platform. */
const TaxQuestCta = ({ compact = false }: { compact?: boolean }) => (
  <aside
    className={`overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-accent/10 ${
      compact ? "p-5" : "p-7"
    }`}
  >
    <div className="flex items-start gap-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
        <Gamepad2 size={22} />
      </span>
      <div>
        <h2 className={`font-heading font-bold text-foreground ${compact ? "text-lg" : "text-xl"}`}>
          Aprenda a jogar com a Tax Quest
        </h2>
        <p className="mt-1 text-sm leading-7 text-muted-foreground">
          Teste o que aprendeu neste artigo com desafios sobre IVA, IRT, NIF e cidadania fiscal em Angola.
        </p>
        <a
          href={TAXQUEST_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Entrar na Tax Quest
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  </aside>
);

export default TaxQuestCta;
