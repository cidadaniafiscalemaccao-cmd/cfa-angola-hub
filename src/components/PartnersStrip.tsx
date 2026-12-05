import partnerAer from "@/assets/partner-aer.jpeg";

const partners = [
  { name: "Academia Educa & Realiza", logo: partnerAer },
  { name: "CFA – Cidadania Fiscal em Acção", logo: "/images/cfa-logo.png" },
];

const PartnersStrip = () => {
  const repeated = Array.from({ length: 6 }, () => partners).flat();

  return (
    <div className="bg-muted/30 border-t border-border py-4 overflow-hidden">
      <div className="flex animate-scroll-x">
        {repeated.map((p, i) => (
          <div key={i} className="flex-shrink-0 mx-12 flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity">
            <img
              src={p.logo}
              alt={p.name}
              className="h-10 w-10 object-contain rounded-full"
              width={40}
              height={40}
              loading="lazy"
              decoding="async"
            />
            <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
              {p.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PartnersStrip;
