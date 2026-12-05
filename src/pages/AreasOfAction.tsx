import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { PageSEO } from "@/components/SEOSchemas";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { GraduationCap, Users, BookOpen, Award, Handshake, Lightbulb, LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCallback, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const areaIcons = [GraduationCap, Users, BookOpen, Award, Handshake, Lightbulb];
const areaKeys = ["education", "mentoring", "content", "training", "partnerships", "wednesdays"];

interface AreaCardProps {
  icon: LucideIcon;
  title: string;
  desc: string;
  index: number;
}

const AreaCard = ({ icon: Icon, title, desc, index }: AreaCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const isMobile = useIsMobile();
  const reducedMotion = useReducedMotion();

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [8, -8]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-8, 8]), { stiffness: 200, damping: 20 });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  }, [mouseX, mouseY, isMobile, reducedMotion]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    setIsHovered(false);
  }, [mouseX, mouseY]);

  const skipFancy = isMobile || reducedMotion;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="relative group"
      style={skipFancy ? undefined : { perspective: 600 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => !skipFancy && setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      {/* Animated gradient border — desktop only */}
      {!skipFancy && (
        <motion.div
          className="area-border-glow absolute -inset-[2px] rounded-xl z-0"
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.4 }}
        />
      )}

      {/* Pulsing glow shadow — desktop only */}
      {!skipFancy && isHovered && (
        <motion.div
          className="absolute -inset-2 rounded-xl z-0"
          animate={{
            boxShadow: [
              "0 0 15px hsl(var(--primary) / 0.2), 0 0 30px hsl(var(--accent) / 0.1)",
              "0 0 25px hsl(var(--primary) / 0.4), 0 0 50px hsl(var(--accent) / 0.2)",
              "0 0 15px hsl(var(--primary) / 0.2), 0 0 30px hsl(var(--accent) / 0.1)",
            ],
          }}
          transition={{ duration: 2, repeat: 3, ease: "easeInOut" }}
        />
      )}

      {/* Card */}
      <motion.div
        className="relative rounded-xl border border-border bg-card p-8 z-10 cursor-pointer overflow-hidden"
        style={skipFancy ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileHover={skipFancy ? { scale: 1.02 } : { scale: 1.03 }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
      >
        {/* Shine sweep — desktop only */}
        {!skipFancy && <div className="area-shine absolute inset-0 z-20 pointer-events-none rounded-xl" />}

        {/* Animated icon */}
        <motion.div
          className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center mb-5"
          animate={
            isHovered && !skipFancy
              ? { scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }
              : { scale: 1, rotate: 0 }
          }
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <Icon size={28} className="text-primary" />
        </motion.div>

        <h3 className="font-heading text-xl font-bold text-foreground mb-3">{title}</h3>
        <p className="text-muted-foreground leading-relaxed">{desc}</p>
      </motion.div>
    </motion.div>
  );
};

const AreasOfAction = () => {
  const { t } = useTranslation();

  const areas = areaKeys.map((key, i) => ({
    icon: areaIcons[i],
    title: t(`areas.${key}`),
    desc: t(`areas.${key}Desc`),
  }));

  return (
    <Layout>
      <PageSEO title={t("areas.seoTitle")} description={t("areas.seoDesc")} path="/areas" />
      <Section>
        <SectionHeader as="h1" title={t("areas.title")} subtitle={t("areas.subtitle")} />
        <div className="grid md:grid-cols-2 gap-8">
          {areas.map((area, i) => (
            <AreaCard key={area.title} {...area} index={i} />
          ))}
        </div>
      </Section>
    </Layout>
  );
};

export default AreasOfAction;
