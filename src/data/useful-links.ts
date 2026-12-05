import { Building2, Landmark, BookMarked, type LucideIcon } from "lucide-react";

export type UsefulLinkCategory = "legislation" | "institutions";

export interface UsefulLink {
  id: string;
  title: string;
  href: string;
  domain: string;
  icon: LucideIcon;
  category: UsefulLinkCategory;
  featured?: boolean;
  subLinks?: { label: string; href: string }[];
}

export const usefulLinks: UsefulLink[] = [
  {
    id: "portalContribuinte",
    title: "Portal do Contribuinte",
    href: "https://portaldocontribuinte.minfin.gov.ao/",
    domain: "portaldocontribuinte.minfin.gov.ao",
    icon: Building2,
    category: "legislation",
    featured: true,
    subLinks: [
      { label: "Legislação", href: "https://portaldocontribuinte.minfin.gov.ao/legislacao" },
      { label: "Impostos e Taxas", href: "https://portaldocontribuinte.minfin.gov.ao/impostos-e-taxas" },
    ],
  },
  {
    id: "lex",
    title: "LEX.AO",
    href: "https://lex.ao/",
    domain: "lex.ao",
    icon: BookMarked,
    category: "legislation",
  },
  {
    id: "minfin",
    title: "Ministério das Finanças de Angola",
    href: "https://www.minfin.gov.ao/",
    domain: "minfin.gov.ao",
    icon: Landmark,
    category: "institutions",
  },
];

export const usefulLinksCategories: UsefulLinkCategory[] = ["legislation", "institutions"];
