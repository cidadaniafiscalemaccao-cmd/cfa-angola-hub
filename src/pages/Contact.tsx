import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { PageSEO } from "@/components/SEOSchemas";
import { Mail, Phone, MapPin, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";
import { getRecaptchaToken } from "@/lib/recaptcha";
import { logSecurityEvent } from "@/lib/security-log";

const Contact = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "", newsletter: false, consent: false });
  const [honeypot, setHoneypot] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) { setSubmitted(true); return; }
    setLoading(true);
    setError(null);

    try {
      const recaptcha_token = await getRecaptchaToken("contact").catch(() => null);
      const { data, error: fnError } = await supabase.functions.invoke("send-contact", {
        body: { ...formData, _hp: honeypot, recaptcha_token },
      });
      if (fnError) {
        // Surface the server's Portuguese message instead of the generic transport error.
        let msg = "";
        try {
          const body = await (fnError as { context?: Response }).context?.json();
          msg = body?.error ?? "";
        } catch { /* ignore */ }
        throw new Error(msg || t("contact.errorGeneric"));
      }
      if (data?.error) {
        logSecurityEvent("form_blocked", { severity: "warning", route: "/contacto", metadata: { reason: data.error } });
        throw new Error(data.error);
      }
      logSecurityEvent("form_submission", { route: "/contacto" });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || t("contact.errorGeneric"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <PageSEO title={t("contact.seoTitle")} description={t("contact.seoDesc")} path="/contacto" />
      <Section>
        <SectionHeader as="h1" title={t("contact.title")} subtitle={t("contact.subtitle")} />
        <div className="grid md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <Mail className="text-primary mt-1" size={20} />
              <div>
                <h3 className="font-heading font-bold text-foreground">{t("contact.email")}</h3>
                <a href="mailto:cidadaniafiscalemaccao@gmail.com" className="text-muted-foreground hover:text-primary transition-colors text-sm">cidadaniafiscalemaccao@gmail.com</a>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone className="text-primary mt-1" size={20} />
              <div>
                <h3 className="font-heading font-bold text-foreground">{t("contact.phone")}</h3>
                <div className="flex flex-col gap-1">
                  <a href="tel:+244957900494" className="text-muted-foreground hover:text-primary transition-colors text-sm">+244 957 900 494</a>
                  <a href="tel:+244928834269" className="text-muted-foreground hover:text-primary transition-colors text-sm">+244 928 834 269</a>
                </div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <MapPin className="text-primary mt-1" size={20} />
              <div>
                <h3 className="font-heading font-bold text-foreground">{t("contact.location")}</h3>
                <p className="text-muted-foreground text-sm">Luanda, Angola</p>
              </div>
            </div>
            <div className="mt-6 rounded-xl overflow-hidden border border-border">
              <iframe title="Localização CFA - Luanda, Angola" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125637.07839036498!2d13.1740073!3d-8.8383331!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1a51f15cdc4f03bd%3A0x850c1c5c76ff52ba!2sLuanda%2C%20Angola!5e0!3m2!1sen!2s!4v1700000000000!5m2!1sen!2s" width="100%" height="250" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </div>

          <div>
            {submitted ? (
              <div className="rounded-xl border border-secondary bg-secondary/10 p-8 text-center">
                <h3 className="font-heading text-xl font-bold text-foreground mb-2">{t("contact.successTitle")}</h3>
                <p className="text-muted-foreground">{t("contact.successDesc")}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="absolute -left-[9999px]" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input id="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                </div>
                {error && <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1">{t("contact.nameLabel")} *</label>
                  <input id="name" type="text" required maxLength={100} className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">{t("contact.emailLabel")} *</label>
                  <input id="email" type="email" required maxLength={255} className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-foreground mb-1">{t("contact.subjectLabel")} *</label>
                  <input id="subject" type="text" required maxLength={200} className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-foreground mb-1">{t("contact.messageLabel")} *</label>
                  <textarea id="message" required maxLength={2000} rows={5} className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} />
                </div>
                <div className="flex items-start gap-2">
                  <input id="newsletter" type="checkbox" className="rounded border-input mt-1" checked={formData.newsletter} onChange={(e) => setFormData({ ...formData, newsletter: e.target.checked })} />
                  <label htmlFor="newsletter" className="text-sm text-muted-foreground">{t("contact.newsletterLabel")}</label>
                </div>
                <div className="flex items-start gap-2">
                  <input id="consent" type="checkbox" required className="rounded border-input mt-1" checked={formData.consent} onChange={(e) => setFormData({ ...formData, consent: e.target.checked })} />
                  <label htmlFor="consent" className="text-sm text-muted-foreground">
                    {t("contact.consentPrefix")} <Link to="/privacidade" className="text-primary hover:underline" target="_blank">{t("contact.privacyPolicy")}</Link> {t("contact.consentSuffix")} *
                  </label>
                </div>
                <button type="submit" disabled={loading || !formData.consent} className="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                  {loading && <Loader2 size={18} className="animate-spin" />}
                  {loading ? t("contact.sending") : t("contact.send")}
                </button>
                <p className="text-xs text-muted-foreground text-center">
                  {t("contact.disclaimer")} <Link to="/privacidade" className="text-primary hover:underline">{t("contact.privacyPolicy")}</Link>.
                </p>
              </form>
            )}
          </div>
        </div>
      </Section>
    </Layout>
  );
};

export default Contact;
