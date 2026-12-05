import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import ScrollToTop from "./components/ScrollToTop";
import { routeLoaders, prefetchPopularRoutes } from "./lib/routePrefetch";

// Public pages share their loaders with the prefetcher so a hovered link and the
// actual navigation resolve to the same (already cached) module promise.
const About = lazy(routeLoaders["/sobre"]);
const AreasOfAction = lazy(routeLoaders["/areas"]);
const Projects = lazy(routeLoaders["/projectos"]);
const Impact = lazy(routeLoaders["/impacto"]);
const ContentPage = lazy(routeLoaders["/conteudo"]);
const GuiaIva = lazy(routeLoaders["/conteudo/guia-iva"]);
const Transparency = lazy(routeLoaders["/transparencia"]);
const SupportUs = lazy(routeLoaders["/apoie"]);
const Contact = lazy(routeLoaders["/contacto"]);
const Gallery = lazy(routeLoaders["/galeria"]);
const Organigrama = lazy(routeLoaders["/organigrama"]);
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminGallery = lazy(() => import("./pages/AdminGallery"));
const AdminContacts = lazy(() => import("./pages/AdminContacts"));
const AdminCounters = lazy(() => import("./pages/AdminCounters"));
const AdminLogs = lazy(() => import("./pages/AdminLogs"));
const AdminTransparency = lazy(() => import("./pages/AdminTransparency"));
const AdminSecurity = lazy(() => import("./pages/AdminSecurity"));
const HowItWorks = lazy(routeLoaders["/como-funciona"]);
const Resources = lazy(routeLoaders["/recursos"]);
const UsefulLinksPage = lazy(routeLoaders["/links-uteis"]);
const ProtectedRoute = lazy(() => import("./components/ProtectedRoute"));
const PrivacyPolicy = lazy(routeLoaders["/privacidade"]);
const CookiePolicy = lazy(routeLoaders["/cookies"]);
const TermsOfUse = lazy(routeLoaders["/termos"]);
const FAQ = lazy(routeLoaders["/faq"]);
const WorkshopEducacaoFiscal = lazy(routeLoaders["/workshop-educacao-fiscal-cidadania-jovem"]);
const TaxQuestGate = lazy(() => import("./pages/TaxQuestGate"));
const AdminResetPassword = lazy(() => import("./pages/AdminResetPassword"));
const AdminWorkshop = lazy(() => import("./pages/AdminWorkshop"));
const AdminAnnouncements = lazy(() => import("./pages/AdminAnnouncements"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const BlogCategory = lazy(() => import("./pages/BlogCategory"));
const BlogTag = lazy(() => import("./pages/BlogTag"));
const BlogSearch = lazy(() => import("./pages/BlogSearch"));
const BlogAuthors = lazy(() => import("./pages/BlogAuthors"));
const BlogAuthor = lazy(() => import("./pages/BlogAuthor"));
const BlogHonours = lazy(() => import("./pages/BlogHonours"));
const BlogSaved = lazy(() => import("./pages/BlogSaved"));
const BlogAuth = lazy(() => import("./pages/BlogAuth"));
const BlogResetPassword = lazy(() => import("./pages/BlogResetPassword"));
const AdminBlog = lazy(() => import("./pages/AdminBlog"));
const AdminBlogPost = lazy(() => import("./pages/AdminBlogPost"));
const AdminBlogComments = lazy(() => import("./pages/AdminBlogComments"));
const AdminBlogAuthors = lazy(() => import("./pages/AdminBlogAuthors"));
const AdminBlogTaxonomy = lazy(() => import("./pages/AdminBlogTaxonomy"));
const AdminBlogMedia = lazy(() => import("./pages/AdminBlogMedia"));
const AdminBlogRecognition = lazy(() => import("./pages/AdminBlogRecognition"));

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000 } },
});

const Loading = () => (
  <div className="flex min-h-screen items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
  </div>
);

const IdlePrefetch = () => {
  useEffect(() => {
    prefetchPopularRoutes();
  }, []);
  return null;
};

const App = () => (
  <HelmetProvider>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <IdlePrefetch />
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/sobre" element={<About />} />
            <Route path="/areas" element={<AreasOfAction />} />
            <Route path="/como-funciona" element={<HowItWorks />} />
            <Route path="/projectos" element={<Projects />} />
            <Route path="/impacto" element={<Impact />} />
            <Route path="/conteudo" element={<ContentPage />} />
            <Route path="/conteudo/guia-iva" element={<GuiaIva />} />
            <Route path="/transparencia" element={<Transparency />} />
            <Route path="/apoie" element={<SupportUs />} />
            <Route path="/contacto" element={<Contact />} />
            <Route path="/galeria" element={<Gallery />} />
            <Route path="/organigrama" element={<Organigrama />} />
            <Route path="/recursos" element={<Resources />} />
            <Route path="/links-uteis" element={<UsefulLinksPage />} />
            <Route path="/gestao" element={<AdminLogin />} />
            <Route path="/gestao/redefinir-senha" element={<AdminResetPassword />} />
            <Route path="/gestao/galeria" element={<ProtectedRoute><AdminGallery /></ProtectedRoute>} />
            <Route path="/gestao/contadores" element={<ProtectedRoute><AdminCounters /></ProtectedRoute>} />
            <Route path="/gestao/transparencia" element={<ProtectedRoute><AdminTransparency /></ProtectedRoute>} />
            <Route path="/gestao/contactos" element={<ProtectedRoute><AdminContacts /></ProtectedRoute>} />
            <Route path="/gestao/logs" element={<ProtectedRoute><AdminLogs /></ProtectedRoute>} />
            <Route path="/gestao/seguranca" element={<ProtectedRoute><AdminSecurity /></ProtectedRoute>} />
            <Route path="/gestao/workshop" element={<ProtectedRoute><AdminWorkshop /></ProtectedRoute>} />
            <Route path="/gestao/anuncios" element={<ProtectedRoute><AdminAnnouncements /></ProtectedRoute>} />
            <Route path="/privacidade" element={<PrivacyPolicy />} />
            <Route path="/cookies" element={<CookiePolicy />} />
            <Route path="/termos" element={<TermsOfUse />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/workshop-educacao-fiscal-cidadania-jovem" element={<WorkshopEducacaoFiscal />} />
            <Route path="/tax-quest" element={<TaxQuestGate />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/pesquisa" element={<BlogSearch />} />
            <Route path="/blog/autores" element={<BlogAuthors />} />
            <Route path="/blog/autores/:slug" element={<BlogAuthor />} />
            <Route path="/blog/honras" element={<BlogHonours />} />
            <Route path="/blog/guardados" element={<BlogSaved />} />
            <Route path="/blog/entrar" element={<BlogAuth />} />
            <Route path="/blog/redefinir-senha" element={<BlogResetPassword />} />
            <Route path="/blog/categoria/:slug" element={<BlogCategory />} />
            <Route path="/blog/tag/:slug" element={<BlogTag />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/gestao/blog" element={<ProtectedRoute allow="editor"><AdminBlog /></ProtectedRoute>} />
            <Route path="/gestao/blog/artigo/:id" element={<ProtectedRoute allow="editor"><AdminBlogPost /></ProtectedRoute>} />
            <Route path="/gestao/blog/comentarios" element={<ProtectedRoute allow="editor"><AdminBlogComments /></ProtectedRoute>} />
            <Route path="/gestao/blog/autores" element={<ProtectedRoute allow="editor"><AdminBlogAuthors /></ProtectedRoute>} />
            <Route path="/gestao/blog/taxonomia" element={<ProtectedRoute allow="editor"><AdminBlogTaxonomy /></ProtectedRoute>} />
            <Route path="/gestao/blog/midia" element={<ProtectedRoute allow="editor"><AdminBlogMedia /></ProtectedRoute>} />
            <Route path="/gestao/blog/reconhecimento" element={<ProtectedRoute allow="editor"><AdminBlogRecognition /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </HelmetProvider>
);

export default App;
