import Layout from "@/components/Layout";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import { PageSEO } from "@/components/SEOSchemas";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Target, Eye, Heart, Users, Shield, BookOpen, Lightbulb, Vote, CheckCircle, Flame, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useCallback, useState } from "react";
import ValueCard from "@/components/ValueCard";
import victorImg from "@/assets/founders/victor.jpg";
import marcosImg from "@/assets/founders/marcos.jpg";
import edvanioImg from "@/assets/founders/edvanio.jpg";
import eliasImg from "@/assets/founders/elias.jpg";
import firminoImg from "@/assets/founders/firmino.jpg";
import teodorImg from "@/assets/founders/teodor.jpg";

const valueIcons = [BookOpen, Vote, CheckCircle, Lightbulb, Shield, Eye, Flame];
const valueKeys = ["accessible", "civic", "responsibility", "innovation", "integrity", "transparency", "action"];

const founders = [
  { name: "Victor da Silva Agostinho", photo: victorImg },
  { name: "Marcos João Mateus", photo: marcosImg },
  { name: "Edvânio Domingos Moisés", photo: edvanioImg },
  { name: "Elias Bráulio Bumba Zeferino", photo: eliasImg },
  { name: "Firmino Luís da Conceição Miguel", photo: firminoImg },
  { name: "Teodor Alberto Ndandji Feliciano", photo: teodorImg },
];

/* ── FounderCard with 3D tilt, animated border, glow ── */
const FounderCard = ({ name, photo, index }: { name: string; photo: string; index: number }) => {
  const [isHovered, setIsHovered] = useState(false);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [12, -12]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-12, 12]), { stiffness: 200, damping: 20 });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  }, [mouseX, mouseY]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    setIsHovered(false);
  }, [mouseX, mouseY]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateZ: -3 + index * 1.2 }}
      whileInView={{ opacity: 1, y: 0, rotateZ: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.12, type: "spring", stiffness: 120, damping: 14 }}
      className="flex flex-col items-center gap-4"
    >
      <div
        className="relative group"
        style={{ perspective: 800 }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
      >
        {/* Animated gradient border ring */}
        <motion.div
          className="founder-border-glow absolute -inset-[3px] rounded-full z-0"
          animate={{ opacity: isHovered ? 1 : 0.5 }}
          transition={{ duration: 0.4 }}
        />

        {/* Pulsing glow shadow */}
        <motion.div
          className="absolute -inset-3 rounded-full z-0"
          animate={{
            boxShadow: isHovered
              ? [
                  "0 0 20px hsl(var(--primary) / 0.3), 0 0 40px hsl(var(--accent) / 0.15)",
                  "0 0 30px hsl(var(--primary) / 0.5), 0 0 60px hsl(var(--accent) / 0.25)",
                  "0 0 20px hsl(var(--primary) / 0.3), 0 0 40px hsl(var(--accent) / 0.15)",
                ]
              : "0 0 0px transparent",
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* 3D tilt container */}
        <motion.div
          className="relative w-36 h-36 rounded-full overflow-hidden z-10 cursor-pointer"
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          whileHover={{ scale: 1.08 }}
          transition={{ type: "spring", stiffness: 300, damping: 15 }}
        >
          <img
            src={photo}
            alt={name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />

          {/* Shine sweep overlay */}
          <div className="founder-shine absolute inset-0 z-20 pointer-events-none rounded-full" />

          {/* Hover overlay with sparkle */}
          <motion.div
            className="absolute inset-0 z-30 flex items-center justify-center bg-primary/20 backdrop-blur-[2px] rounded-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              animate={isHovered ? { rotate: [0, 180, 360], scale: [0.5, 1.2, 1] } : {}}
              transition={{ duration: 0.6 }}
            >
              <Sparkles className="w-8 h-8 text-accent" />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Floating particles on hover */}
        {isHovered && (
          <>
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1.5 h-1.5 rounded-full bg-accent z-20"
                style={{
                  left: "50%",
                  top: "50%",
                }}
                initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                animate={{
                  x: Math.cos((i * Math.PI * 2) / 6) * 80,
                  y: Math.sin((i * Math.PI * 2) / 6) * 80,
                  opacity: [0, 1, 0],
                  scale: [0, 1.5, 0],
                }}
                transition={{ duration: 1.2, delay: i * 0.08, ease: "easeOut" }}
              />
            ))}
          </>
        )}
      </div>

      {/* Name with slide-up on hover */}
      <motion.p
        className="font-heading text-sm font-semibold text-foreground text-center"
        whileHover={{ y: -4, color: "hsl(var(--primary))" }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        {name}
      </motion.p>
    </motion.div>
  );
};

const About = () => {
  const { t } = useTranslation();

  const values = valueKeys.map((key, i) => ({
    icon: valueIcons[i],
    title: t(`about.value_${key}`),
    desc: t(`about.value_${key}_desc`),
  }));

  return (
    <Layout>
      <PageSEO title={t("about.seoTitle")} description={t("about.seoDesc")} path="/sobre" />
      <Section>
        <SectionHeader as="h1" title={t("about.title")} subtitle={t("about.subtitle")} />

        <div className="grid md:grid-cols-2 gap-12 mb-16">
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-4">{t("about.historyTitle")}</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">{t("about.historyP1")}</p>
            <p className="text-muted-foreground leading-relaxed">{t("about.historyP2")}</p>
          </div>
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-3 mb-3">
                <Target className="text-primary" size={24} />
                <h4 className="font-heading text-lg font-bold text-foreground">{t("about.mission")}</h4>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">{t("about.missionDesc")}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-3 mb-3">
                <Eye className="text-secondary" size={24} />
                <h4 className="font-heading text-lg font-bold text-foreground">{t("about.vision")}</h4>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">{t("about.visionDesc")}</p>
            </div>
          </div>
        </div>
      </Section>

      <Section alt>
        <SectionHeader title={t("about.valuesTitle")} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {values.map(({ icon, title, desc }, i) => (
            <ValueCard key={title} icon={icon} title={title} desc={desc} index={i} />
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeader title={t("about.foundersTitle")} subtitle={t("about.foundersSubtitle")} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {founders.map(({ name, photo }, i) => (
            <FounderCard key={name} name={name} photo={photo} index={i} />
          ))}
        </div>
      </Section>

      <Section alt>
        <div className="text-center">
          <h3 className="font-heading text-xl font-bold text-foreground mb-2">{t("about.orgTitle")}</h3>
          <p className="text-muted-foreground text-sm mb-4">{t("about.orgDesc")}</p>
          <Link to="/organigrama" className="inline-flex items-center gap-2 text-primary font-semibold hover:underline">
            {t("about.orgLink")}
          </Link>
        </div>
      </Section>
    </Layout>
  );
};

export default About;
