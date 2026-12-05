interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  center?: boolean;
  /** Heading level. Use "h1" for the primary page title. */
  as?: "h1" | "h2";
}

const SectionHeader = ({ title, subtitle, center = true, as: Heading = "h2" }: SectionHeaderProps) => (
  <div className={`mb-12 ${center ? "text-center" : ""}`}>
    <Heading className="font-heading text-3xl md:text-4xl font-bold text-foreground">
      {title}
    </Heading>
    {subtitle && (
      <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
        {subtitle}
      </p>
    )}
    <div className={`mt-4 h-1 w-16 rounded-full bg-accent ${center ? "mx-auto" : ""}`} />
  </div>
);

export default SectionHeader;
