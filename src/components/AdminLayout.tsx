import { Link, useLocation } from "react-router-dom";
import { Images, Mail, LogOut, Menu, X, BarChart3, ScrollText, FileText, Shield, CalendarCheck, Megaphone, Newspaper, MessageSquare, Users, Tags, FolderOpen, Award } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";

const navItems = [
  { label: "Galeria", href: "/gestao/galeria", icon: Images },
  { label: "Contadores", href: "/gestao/contadores", icon: BarChart3 },
  { label: "Transparência", href: "/gestao/transparencia", icon: FileText },
  { label: "Contactos", href: "/gestao/contactos", icon: Mail },
  { label: "Logs", href: "/gestao/logs", icon: ScrollText },
  { label: "Segurança", href: "/gestao/seguranca", icon: Shield },
  { label: "Workshop", href: "/gestao/workshop", icon: CalendarCheck },
  { label: "Anúncios", href: "/gestao/anuncios", icon: Megaphone },
];

// Editorial area: available to admins and editors.
const blogItems = [
  { label: "Artigos", href: "/gestao/blog", icon: Newspaper },
  { label: "Comentários", href: "/gestao/blog/comentarios", icon: MessageSquare },
  { label: "Autores", href: "/gestao/blog/autores", icon: Users },
  { label: "Categorias e tags", href: "/gestao/blog/taxonomia", icon: Tags },
  { label: "Media", href: "/gestao/blog/midia", icon: FolderOpen },
  { label: "Distintivos e honras", href: "/gestao/blog/reconhecimento", icon: Award },
];

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const { signOut, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);

  // Close the mobile drawer whenever the route changes
  useEffect(() => { setOpen(false); }, [location.pathname]);

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => { document.head.removeChild(meta); };
  }, []);

  return (
    <div className="flex min-h-screen bg-muted">
      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center gap-3 border-b border-border bg-card px-4 py-3 md:hidden">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
        <span className="truncate text-base font-bold text-primary" style={{ fontFamily: "'Agbalumo', cursive" }}>
          Gestão CFA
        </span>
      </header>

      {open ? (
        <div
          className="fixed inset-0 z-40 bg-foreground/40 md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col border-r border-border bg-card transition-transform duration-300 md:static md:z-auto md:w-56 md:max-w-none md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 border-b border-border">
          <Link to={isAdmin ? "/gestao/galeria" : "/gestao/blog"} className="text-lg font-bold text-primary" style={{ fontFamily: "'Agbalumo', cursive" }}>
            Cidadania Fiscal em Acção
          </Link>
        </div>
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {isAdmin ? <p className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Site</p> : null}
          {(isAdmin ? navItems : []).map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                location.pathname === item.href
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          ))}
          <p className="px-3 pt-4 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Blog</p>
          {blogItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                location.pathname === item.href
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-2 border-t border-border">
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 overflow-x-hidden p-4 pt-20 md:p-6 md:pt-6">{children}</main>
    </div>
  );
};

export default AdminLayout;
