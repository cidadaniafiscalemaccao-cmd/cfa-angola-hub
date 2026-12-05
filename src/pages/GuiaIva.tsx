import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { PageSEO, BASE } from "@/components/SEOSchemas";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ExternalLink, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const rates = [
  { label: "Taxa geral do IVA", value: "14%", note: "Regra aplicável à maioria dos bens e serviços tributáveis." },
  { label: "Taxa reduzida", value: "5% / 7%", note: "Aplicável a determinados bens alimentares e a regimes específicos previstos na lei." },
  { label: "Taxa zero / isenções", value: "0%", note: "Operações isentas ou não sujeitas, nos termos do Código do IVA." },
];

const faq = [
  {
    q: "O que é o IVA em Angola?",
    a: "O IVA (Imposto sobre o Valor Acrescentado) é um imposto indirecto que incide sobre o consumo de bens e serviços em Angola. É liquidado em cada fase do circuito económico, mas quem suporta o custo final é o consumidor.",
  },
  {
    q: "Como funciona o IVA na prática?",
    a: "As empresas registadas cobram IVA nas vendas (IVA liquidado) e deduzem o IVA pago nas compras (IVA dedutível). A diferença é entregue à Administração Geral Tributária (AGT) através da declaração periódica.",
  },
  {
    q: "Quem está isento de IVA?",
    a: "Existem isenções previstas no Código do IVA, nomeadamente em operações como determinados serviços de saúde, educação e transacções financeiras, além de regimes especiais para contribuintes de menor dimensão. A lista actualizada consta da legislação publicada no Portal do Contribuinte.",
  },
  {
    q: "Qual é o impacto do IVA no consumidor?",
    a: "Como o imposto está incluído no preço final, o consumidor paga IVA em quase todas as compras. Exigir a factura é a forma de garantir que o imposto cobrado é efectivamente entregue ao Estado.",
  },
  {
    q: "Preciso de NIF para as facturas com IVA?",
    a: "Sim. O NIF identifica o contribuinte e é obrigatório nas facturas emitidas por sujeitos passivos de IVA, sendo essencial para a dedução do imposto pelas empresas.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Guia Completo sobre o IVA em Angola",
  about: "IVA em Angola — Imposto sobre o Valor Acrescentado",
  inLanguage: "pt-AO",
  mainEntityOfPage: `${BASE}/conteudo/guia-iva`,
  publisher: { "@type": "Organization", name: "CFA – Cidadania Fiscal em Acção", url: BASE },
};

const GuiaIva = () => (
  <Layout>
    <PageSEO
      title="Guia Completo sobre o IVA em Angola | CFA"
      description="Como funciona o IVA em Angola: taxas, isenções, obrigações das empresas e impacto no consumidor. Guia educativo da CFA — Cidadania Fiscal em Acção."
      path="/conteudo/guia-iva"
    />
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
    </Helmet>

    <Section>
      <SectionHeader
        as="h1"
        title="Guia Completo sobre o IVA em Angola"
        subtitle="O que é o Imposto sobre o Valor Acrescentado, como funciona, quem está isento e porque é que cada consumidor angolano deve exigir factura."
      />

      <div className="max-w-3xl mx-auto space-y-10 text-muted-foreground leading-relaxed">
        <p>
          O IVA — Imposto sobre o Valor Acrescentado — é hoje uma das principais fontes de receita
          fiscal do Estado angolano. Entrou em vigor em Outubro de 2019, substituindo o antigo Imposto
          de Consumo, e passou a acompanhar praticamente todas as transacções de bens e serviços no país.
          Compreender o IVA é um passo essencial de cidadania fiscal: é o imposto que o cidadão paga com
          mais frequência, muitas vezes sem se dar conta.
        </p>

        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Como funciona o IVA</h2>
          <p>
            O IVA incide sobre o valor acrescentado em cada fase do circuito económico. As empresas
            registadas como sujeitos passivos cobram o imposto nas suas vendas e deduzem o imposto que
            suportaram nas compras. A diferença entre o IVA liquidado e o IVA dedutível é entregue à
            Administração Geral Tributária (AGT) através da declaração periódica submetida no Portal do
            Contribuinte. Quem suporta o custo final é sempre o consumidor, porque o imposto está
            incluído no preço praticado.
          </p>
        </div>

        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Taxas aplicáveis</h2>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-section-alt">
                <tr>
                  <th className="text-left p-4 font-heading text-foreground">Regime</th>
                  <th className="text-left p-4 font-heading text-foreground">Taxa</th>
                  <th className="text-left p-4 font-heading text-foreground">Nota</th>
                </tr>
              </thead>
              <tbody>
                {rates.map((r) => (
                  <tr key={r.label} className="border-t border-border">
                    <td className="p-4 text-foreground font-semibold">{r.label}</td>
                    <td className="p-4 text-primary font-bold">{r.value}</td>
                    <td className="p-4">{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs">
            As taxas e os regimes especiais podem ser alterados por lei. Confirme sempre a versão em
            vigor do Código do IVA no{" "}
            <a
              href="https://portaldocontribuinte.minfin.gov.ao/legislacao"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline inline-flex items-center gap-1"
            >
              Portal do Contribuinte <ExternalLink size={12} />
            </a>
            .
          </p>
        </div>

        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Quem está isento</h2>
          <p>
            O Código do IVA prevê operações isentas e regimes simplificados para contribuintes de menor
            dimensão. Entre as isenções mais conhecidas estão determinados serviços de saúde e educação,
            operações financeiras e algumas transmissões de bens essenciais. Como a lista é revista com
            frequência, deve ser sempre consultada na legislação oficial publicada pelo Ministério das
            Finanças e pela AGT.
          </p>
        </div>

        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">
            Impacto no consumidor e o papel da factura
          </h2>
          <p>
            Cada vez que compra um bem ou paga um serviço, é provável que esteja a pagar IVA. Exigir a
            factura com NIF é a forma mais simples de garantir que o imposto cobrado chega efectivamente
            ao Estado e financia serviços públicos. É por isso que a CFA defende o lema{" "}
            <strong className="text-foreground">Educar para Tributar. Tributar para Desenvolver.</strong>
          </p>
        </div>

        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Perguntas frequentes</h2>
          <div className="space-y-4">
            {faq.map((f, i) => (
              <motion.div
                key={f.q}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl border border-border bg-card p-5"
              >
                <h3 className="font-heading text-base font-bold text-foreground mb-2">{f.q}</h3>
                <p className="text-sm">{f.a}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-section-alt p-6 flex flex-wrap gap-4 justify-center">
          <Link
            to="/links-uteis"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Legislação e links oficiais <ArrowRight size={14} />
          </Link>
          <Link
            to="/conteudo"
            className="inline-flex items-center gap-2 rounded-lg border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            Mais conteúdo educativo
          </Link>
        </div>
      </div>
    </Section>
  </Layout>
);

export default GuiaIva;