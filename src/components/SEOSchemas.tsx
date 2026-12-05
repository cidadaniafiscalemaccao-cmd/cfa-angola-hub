import { Helmet } from "react-helmet-async";

const BASE_URL = "https://cfaangola-org.lovable.app";

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": ["Organization", "NGO", "EducationalOrganization"],
  name: "CFA – Cidadania Fiscal em Acção",
  alternateName: [
    "CFA",
    "CFA Angola",
    "cfaangola",
    "CFA – Cidadania Fiscal em Acção",
    "Cidadania Fiscal em Acção",
    "Cidadania Fiscal em Ação",
  ],
  legalName: "CFA – Cidadania Fiscal em Acção",
  url: BASE_URL,
  logo: `${BASE_URL}/images/cfa-logo.png`,
  description:
    "Organização angolana dedicada à cidadania fiscal, educação tributária, consciência fiscal e promoção da cultura tributária em Angola.",
  slogan: "Educar para Tributar. Tributar para Desenvolver.",
  keywords:
    "CFA, cfaangola, CFA Angola, Cidadania Fiscal em Acção, cidadania fiscal, educação fiscal, educação tributária, consciência fiscal, cultura tributária, impostos, tributação em Angola",
  knowsAbout: [
    "cidadania fiscal",
    "fiscalidade",
    "fiscalidade em Angola",
    "educação fiscal",
    "literacia tributária",
    "legislação fiscal angolana",
    "impostos em Angola",
    "IRT — Imposto sobre o Rendimento do Trabalho",
    "IVA em Angola",
    "Imposto Industrial",
    "NIF",
    "AGT — Administração Geral Tributária",
    "Portal do Contribuinte",
  ],
  foundingDate: "2023",
  areaServed: { "@type": "Country", name: "Angola" },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Luanda",
    addressCountry: "AO",
  },
  contactPoint: {
    "@type": "ContactPoint",
    email: "cidadaniafiscalemaccao@gmail.com",
    telephone: "+244957900494",
    contactType: "customer service",
    availableLanguage: ["Portuguese", "English", "French"],
  },
  sameAs: [
    "https://www.facebook.com/share/1Ek7n5GYr6/",
    "https://www.instagram.com/cidadaniafiscalemaccao/",
    "https://www.youtube.com/@CidadaniaFiscalEmAcção",
    "https://www.linkedin.com/company/cfa-cidadania-fiscal-em-ação/",
    "https://www.tiktok.com/@cidadaniafiscalemaccao",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "CFA Angola — Cidadania Fiscal em Acção",
  url: BASE_URL,
  inLanguage: ["pt-AO", "en", "fr"],
  publisher: { "@type": "Organization", name: "CFA – Cidadania Fiscal em Acção" },
  potentialAction: {
    "@type": "SearchAction",
    target: `${BASE_URL}/?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export const BASE = BASE_URL;

interface PageSEOProps {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}

export const PageSEO = ({ title, description, path, noindex = false }: PageSEOProps) => {
  const url = `${BASE_URL}${path}`;
  const image = `${BASE_URL}/images/cfa-logo.png`;
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content={image} />
      <meta property="og:locale" content="pt_AO" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <link rel="alternate" hrefLang="pt" href={url} />
      <link rel="alternate" hrefLang="en" href={url} />
      <link rel="alternate" hrefLang="fr" href={url} />
      <link rel="alternate" hrefLang="x-default" href={url} />
    </Helmet>
  );
};

const SEOSchemas = () => (
  <Helmet>
    <script type="application/ld+json">{JSON.stringify(organizationSchema)}</script>
    <script type="application/ld+json">{JSON.stringify(websiteSchema)}</script>
  </Helmet>
);

export default SEOSchemas;
