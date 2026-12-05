import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";
import { prefetchRoute } from "@/lib/routePrefetch";

const navKeys = [
{ key: "nav.home", href: "/" },
{ key: "nav.about", href: "/sobre" },
{ key: "nav.areas", href: "/areas" },
{ key: "nav.howItWorks", href: "/como-funciona" },
{ key: "nav.projects", href: "/projectos" },
{ key: "nav.impact", href: "/impacto" },
{ key: "nav.gallery", href: "/galeria" },
{ key: "nav.blog", href: "/blog" },
{ key: "nav.content", href: "/conteudo" },
{ key: "nav.usefulLinks", href: "/links-uteis" },
{ key: "nav.transparency", href: "/transparencia" },
{ key: "nav.supportUs", href: "/apoie" },
{ key: "nav.contact", href: "/contacto" }];


const Navbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container-narrow flex h-16 items-center justify-between px-4 md:px-8 flex-nowrap">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img
            alt="CFA – Cidadania Fiscal em Acção"
            className="h-8 w-8 object-contain"
            loading="eager" src="/lovable-uploads/fffa82b7-8327-4447-9ee5-1ae45fdedd1d.png" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-0 whitespace-nowrap flex-nowrap" aria-label="Navegação principal">
          {navKeys.map((item) =>
          <Link
            key={item.href}
            to={item.href}
            onMouseEnter={() => prefetchRoute(item.href)}
            onFocus={() => prefetchRoute(item.href)}
            onTouchStart={() => prefetchRoute(item.href)}
            className={`px-2 py-2 text-xs font-medium rounded-md transition-colors hover:bg-muted hover:text-primary ${
            location.pathname === item.href ?
            "text-primary bg-muted" :
            "text-muted-foreground"}`
            }>
              {t(item.key)}
            </Link>
          )}
          <LanguageSwitcher />
        </nav>

        {/* Mobile toggle */}
        <div className="lg:hidden flex items-center gap-2">
          <LanguageSwitcher />
          <button
            className="p-2 text-foreground"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Fechar menu" : "Abrir menu"}>
            
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open &&
        <motion.nav
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="lg:hidden border-t border-border bg-background overflow-hidden"
          aria-label="Menu móvel">
          
            <div className="container-narrow px-4 py-4 flex flex-col gap-1">
              {navKeys.map((item) =>
            <Link
              key={item.href}
              to={item.href}
              onClick={() => setOpen(false)}
              onTouchStart={() => prefetchRoute(item.href)}
              onFocus={() => prefetchRoute(item.href)}
              className={`px-4 py-3 text-sm font-medium rounded-md transition-colors ${
              location.pathname === item.href ?
              "text-primary bg-muted" :
              "text-muted-foreground hover:bg-muted"}`
              }>
              
                  {t(item.key)}
                </Link>
            )}
            </div>
          </motion.nav>
        }
      </AnimatePresence>
    </header>);

};

export default Navbar;