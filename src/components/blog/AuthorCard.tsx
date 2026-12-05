import { Link } from "react-router-dom";
import { Award } from "lucide-react";
import { SocialIcons } from "@/lib/socialNetworks";
import { formatDate } from "@/lib/blog";

export interface AuthorData {
  id: string;
  name: string;
  slug: string;
  photo_url: string | null;
  bio: string | null;
  topic_area: string | null;
  joined_at: string | null;
  professional_links?: unknown;
}

export interface BadgeData {
  id: string;
  awarded_at: string;
  reason: string | null;
  blog_badges?: { name: string; badge_type: string; description: string | null } | null;
}

export function parseLinks(value: unknown): { label: string; url: string }[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (l): l is { label: string; url: string } =>
      !!l && typeof l === "object" && typeof (l as { url?: unknown }).url === "string",
  );
}

const AuthorCard = ({ author, badges = [] }: { author: AuthorData; badges?: BadgeData[] }) => (
  <section className="mt-12 rounded-2xl border border-border bg-muted/30 p-6" aria-labelledby="sobre-autor">
    <h2 id="sobre-autor" className="font-heading text-lg font-bold text-foreground">
      Sobre o autor
    </h2>
    <div className="mt-4 flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
      {author.photo_url ? (
        <img
          src={author.photo_url}
          alt={`Fotografia de ${author.name}`}
          loading="lazy"
          className="h-20 w-20 rounded-full border-2 border-primary/30 object-cover"
        />
      ) : (
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 font-heading text-2xl font-bold text-primary">
          {author.name.charAt(0)}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <Link to={`/blog/autores/${author.slug}`} className="font-heading text-xl font-bold text-foreground hover:text-primary">
          {author.name}
        </Link>
        <p className="text-sm font-semibold text-primary">Autor CFA</p>
        {author.topic_area ? <p className="text-sm text-muted-foreground">{author.topic_area}</p> : null}
        {author.joined_at ? (
          <p className="text-xs text-muted-foreground">Autor desde {formatDate(author.joined_at)}</p>
        ) : null}
        {author.bio ? <p className="mt-3 text-sm leading-7 text-foreground/85">{author.bio}</p> : null}

        {badges.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {badges.map((b) => (
              <li
                key={b.id}
                title={b.reason ?? b.blog_badges?.description ?? undefined}
                className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold text-foreground"
              >
                <Award size={13} className="text-accent" />
                {b.blog_badges?.name}
              </li>
            ))}
          </ul>
        ) : null}

        {parseLinks(author.professional_links).length > 0 ? (
          <SocialIcons links={parseLinks(author.professional_links)} className="mt-4 justify-center sm:justify-start" />
        ) : null}
      </div>
    </div>
  </section>
);

export default AuthorCard;
