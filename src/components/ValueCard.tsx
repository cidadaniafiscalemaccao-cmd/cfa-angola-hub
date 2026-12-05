import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useCallback, useState } from "react";
import { LucideIcon } from "lucide-react";

interface ValueCardProps {
  icon: LucideIcon;
  title: string;
  desc: string;
  index: number;
}

const ValueCard = ({ icon: Icon, title, desc, index }: ValueCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [8, -8]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-8, 8]), { stiffness: 200, damping: 20 });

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
      initial={{ opacity: 0, y: 30, rotateZ: -2 + index * 0.8 }}
      whileInView={{ opacity: 1, y: 0, rotateZ: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08, type: "spring", stiffness: 120, damping: 14 }}
      className="relative group"
      style={{ perspective: 600 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      {/* Animated gradient border */}
      <motion.div
        className="value-border-glow absolute -inset-[2px] rounded-xl z-0"
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.4 }}
      />

      {/* Pulsing glow shadow */}
      <motion.div
        className="absolute -inset-2 rounded-xl z-0"
        animate={{
          boxShadow: isHovered
            ? [
                "0 0 15px hsl(var(--primary) / 0.2), 0 0 30px hsl(var(--accent) / 0.1)",
                "0 0 25px hsl(var(--primary) / 0.4), 0 0 50px hsl(var(--accent) / 0.2)",
                "0 0 15px hsl(var(--primary) / 0.2), 0 0 30px hsl(var(--accent) / 0.1)",
              ]
            : "0 0 0px transparent",
        }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* 3D tilt card */}
      <motion.div
        className="relative rounded-xl border border-border bg-card p-6 text-center z-10 cursor-pointer overflow-hidden"
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileHover={{ scale: 1.03 }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
      >
        {/* Shine sweep */}
        <div className="value-shine absolute inset-0 z-20 pointer-events-none rounded-xl" />

        {/* Animated icon */}
        <motion.div
          className="mx-auto mb-4 flex items-center justify-center"
          animate={
            isHovered
              ? { rotate: [0, 360], scale: [1, 1.3, 1] }
              : { rotate: 0, scale: 1 }
          }
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <Icon className="text-accent" size={32} />
        </motion.div>

        <h3 className="font-heading text-lg font-bold text-foreground mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </motion.div>
    </motion.div>
  );
};

export default ValueCard;
