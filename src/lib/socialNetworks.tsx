import { Facebook, Instagram, Linkedin, Youtube, Globe, type LucideIcon } from "lucide-react";
import type { SVGProps } from "react";

type IconCmp = LucideIcon | ((p: SVGProps<SVGSVGElement> & { size?: number }) => JSX.Element);

const XIcon = ({ size = 18, ...p }: SVGProps<SVGSVGElement> & { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" {...p}>
    <path d="M18.244 2H21.5l-7.5 8.57L22.75 22h-6.84l-5.36-6.99L4.4 22H1.14l8.02-9.17L.75 2h7.01l4.85 6.4L18.244 2Zm-1.2 18h1.8L6.98 3.9H5.05L17.044 20Z" />
  </svg>
);
const TikTokIcon = ({ size = 18, ...p }: SVGProps<SVGSVGElement> & { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" {...p}>
    <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.77.12V9.77a5.68 5.68 0 1 0 4.91 5.63V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.24-1.48Z" />
  </svg>
);
const WhatsAppIcon = ({ size = 18, ...p }: SVGProps<SVGSVGElement> & { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.17-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.07.89.9-3-.2-.31a8.2 8.2 0 1 1 6.85 3.75Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.56.13-.16.25-.64.8-.79.97-.14.16-.29.18-.54.06a6.7 6.7 0 0 1-3.32-2.9c-.25-.43.25-.4.72-1.33.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42h-.47a.9.9 0 0 0-.66.31 2.77 2.77 0 0 0-.87 2.06 4.8 4.8 0 0 0 1 2.55 11 11 0 0 0 4.2 3.7c1.56.68 2.18.73 2.96.62.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.08.14-1.18-.06-.1-.22-.16-.47-.29Z" />
  </svg>
);

export interface SocialNetwork {
  key: string;
  label: string;
  icon: IconCmp;
  placeholder: string;
  hosts: string[];
}

export const SOCIAL_NETWORKS: SocialNetwork[] = [
  { key: "linkedin", label: "LinkedIn", icon: Linkedin, placeholder: "https://www.linkedin.com/in/...", hosts: ["linkedin.com"] },
  { key: "facebook", label: "Facebook", icon: Facebook, placeholder: "https://www.facebook.com/...", hosts: ["facebook.com", "fb.com"] },
  { key: "instagram", label: "Instagram", icon: Instagram, placeholder: "https://www.instagram.com/...", hosts: ["instagram.com"] },
  { key: "x", label: "X (Twitter)", icon: XIcon, placeholder: "https://x.com/...", hosts: ["x.com", "twitter.com"] },
  { key: "tiktok", label: "TikTok", icon: TikTokIcon, placeholder: "https://www.tiktok.com/@...", hosts: ["tiktok.com"] },
  { key: "youtube", label: "YouTube", icon: Youtube, placeholder: "https://www.youtube.com/@...", hosts: ["youtube.com", "youtu.be"] },
  { key: "whatsapp", label: "WhatsApp", icon: WhatsAppIcon, placeholder: "https://wa.me/244...", hosts: ["wa.me", "whatsapp.com"] },
  { key: "website", label: "Site pessoal", icon: Globe, placeholder: "https://...", hosts: [] },
];

/** Identifies the network from the saved label or the link's address. */
export function networkFor(label: string, url: string): SocialNetwork {
  const byKey = SOCIAL_NETWORKS.find((n) => n.key === label.toLowerCase() || n.label.toLowerCase() === label.toLowerCase());
  if (byKey) return byKey;
  let host = "";
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    /* ignore */
  }
  return SOCIAL_NETWORKS.find((n) => n.hosts.some((h) => host === h || host.endsWith(`.${h}`))) ?? SOCIAL_NETWORKS[SOCIAL_NETWORKS.length - 1];
}

export function normalizeUrl(v: string) {
  const t = v.trim();
  if (!t) return "";
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

/** Icon-only list of social links in CFA colours. */
export const SocialIcons = ({ links, className = "" }: { links: { label: string; url: string }[]; className?: string }) => (
  <ul className={`flex flex-wrap gap-2 ${className}`}>
    {links.map((l) => {
      const n = networkFor(l.label, l.url);
      const Icon = n.icon;
      return (
        <li key={l.url}>
          <a
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${n.label} (abre numa nova janela)`}
            title={n.label}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <Icon size={18} />
          </a>
        </li>
      );
    })}
  </ul>
);
