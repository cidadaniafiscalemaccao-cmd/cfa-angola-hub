import { ReactNode } from "react";

interface SectionProps {
  children: ReactNode;
  className?: string;
  alt?: boolean;
  id?: string;
}

const Section = ({ children, className = "", alt = false, id }: SectionProps) => (
  <section
    id={id}
    className={`section-padding ${alt ? "bg-section-alt" : "bg-background"} ${className}`}
  >
    <div className="container-narrow">{children}</div>
  </section>
);

export default Section;
