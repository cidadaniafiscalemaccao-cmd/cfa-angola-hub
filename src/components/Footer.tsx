import { Link } from "react-router-dom";
import { Facebook, Instagram, Youtube, Linkedin, ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import { prefetchRoute } from "@/lib/routePrefetch";

const socialLinks = [
{ icon: Facebook, href: "https://www.facebook.com/share/1Ek7n5GYr6/", label: "Facebook" },
{ icon: Instagram, href: "https://www.instagram.com/cidadaniafiscalemaccao/", label: "Instagram" },
{ icon: Youtube, href: "https://www.youtube.com/@CidadaniaFiscalEmAcção", label: "YouTube" },
{ icon: Linkedin, href: "https://www.linkedin.com/company/cfa-cidadania-fiscal-em-ação/", label: "LinkedIn" },
{ icon: () => <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.75a8.18 8.18 0 0 0 4.76 1.52V6.84a4.84 4.84 0 0 1-1-.15Z" /></svg>, href: "https://www.tiktok.com/@cidadaniafiscalemaccao", label: "TikTok" }];


const Footer = () => {
  const { t } = useTranslation();

  const footerLinks = [
  {
    title: t("footer.institutional"),
    links: [
    { label: t("footer.about"), href: "/sobre" },
    { label: t("footer.areas"), href: "/areas" },
    { label: t("footer.projects"), href: "/projectos" },
    { label: t("footer.impact"), href: "/impacto" },
    { label: t("footer.howItWorks"), href: "/como-funciona" },
    { label: t("footer.organigrama"), href: "/organigrama" },
    { label: t("footer.resources"), href: "/recursos" }]

  },
  {
    title: t("footer.getInvolved"),
    links: [
    { label: t("footer.supportUs"), href: "/apoie" },
    { label: t("footer.transparency"), href: "/transparencia" },
    { label: t("footer.content"), href: "/conteudo" },
    { label: t("footer.usefulLinks"), href: "/links-uteis" },
    { label: t("footer.contact"), href: "/contacto" },
    { label: t("footer.transparencyPortal"), href: "https://cfa-accao-visao.lovable.app/auth", external: true }]

  },
  {
    title: t("footer.blog"),
    links: [
    { label: t("footer.accessBlog"), href: "/blog" }]

  }];


  return (
    <footer className="bg-navy text-primary-foreground">
      <div className="container-narrow section-padding">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img alt="CFA" className="h-12 w-12 object-contain" src="/lovable-uploads/d2585290-7739-4792-aa14-d863b36f79af.png" />
              <h3 className="font-brand text-sm font-bold whitespace-nowrap -ml-3">Cidadania Fiscal em Acção</h3>
            </div>
            <p className="text-sm opacity-70 leading-relaxed mb-6">{t("footer.tagline")}</p>
            <div className="flex gap-3">
              {socialLinks.map(({ icon: Icon, href, label }) =>
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="w-10 h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors">
                  <Icon size={18} />
                </a>
              )}
            </div>
          </div>

          {/* Link columns */}
          {footerLinks.map((col) =>
          <div key={col.title}>
              <h4 className="font-heading text-sm font-bold uppercase tracking-wider mb-4 text-accent">{col.title}</h4>
              <ul className="space-y-1">
                {col.links.map((link) =>
              link.external ?
              <li key={link.label}>
                      <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-sm opacity-70 hover:opacity-100 transition-opacity inline-flex items-center gap-1 py-2 min-h-[44px]">
                        {link.label} <ExternalLink size={12} />
                      </a>
                    </li> :

              <li key={link.label}>
                      <Link to={link.href} onMouseEnter={() => prefetchRoute(link.href)} onFocus={() => prefetchRoute(link.href)} className="text-sm opacity-70 hover:opacity-100 transition-opacity block py-2 min-h-[44px]">{link.label}</Link>
                    </li>

              )}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-10 pt-6 border-t border-primary-foreground/10">
          <p className="text-xs opacity-40 text-center leading-relaxed max-w-xl mx-auto mb-6">{t("footer.governance")}</p>
        </div>

        <div className="pt-4 border-t border-primary-foreground/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs opacity-50">© {new Date().getFullYear()} CFA – Cidadania Fiscal em Acção. {t("footer.rights")}</p>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-3">
            <Link to="/privacidade" className="text-xs opacity-50 hover:opacity-80 transition-opacity py-2 min-h-[44px] inline-flex items-center">{t("footer.privacy")}</Link>
            <Link to="/cookies" className="text-xs opacity-50 hover:opacity-80 transition-opacity py-2 min-h-[44px] inline-flex items-center">{t("footer.cookies")}</Link>
            <Link to="/termos" className="text-xs opacity-50 hover:opacity-80 transition-opacity py-2 min-h-[44px] inline-flex items-center">{t("footer.terms")}</Link>
            <Link to="/faq" className="text-xs opacity-50 hover:opacity-80 transition-opacity py-2 min-h-[44px] inline-flex items-center">FAQ</Link>
            <a href="/gestao" className="text-xs opacity-30 hover:opacity-50 transition-opacity py-2 min-h-[44px] inline-flex items-center">{t("footer.management")}</a>
          </div>
        </div>
      </div>
    </footer>);

};

export default Footer;