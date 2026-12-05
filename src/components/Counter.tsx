import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface CounterProps {
  end: number;
  suffix?: string;
  label: string;
  index?: number;
}

const getDuration = (value: number) => Math.min(3000, Math.max(1000, Math.log10(Math.max(value, 1)) * 1000));

const Counter = ({ end, suffix = "", label, index = 0 }: CounterProps) => {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);
  const isMobile = useIsMobile();
  const reducedMotion = useReducedMotion();

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [10, -10]), { stiffness: 150, damping: 15 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-10, 10]), { stiffness: 150, damping: 15 });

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

  useEffect(() => {
    hasAnimated.current = false;
    setCount(0);
    setDone(false);

    if (reducedMotion) {
      setCount(end);
      setDone(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = getDuration(end);
          const startTime = performance.now();
          const animate = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * end));
            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              setDone(true);
            }
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, reducedMotion]);

  const skipFancy = isMobile || reducedMotion;

  return (
    <motion.div
      ref={ref}
      className="relative group"
      style={skipFancy ? undefined : { perspective: 600 }}
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 40, scale: 0.8, rotateX: 15 }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 80, damping: 12, delay: index * 0.1 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => !skipFancy && setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      {/* Animated gradient border — desktop only */}
      {!skipFancy && (
        <motion.div
          className="counter-border-glow absolute -inset-[2px] rounded-xl z-0"
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.4 }}
        />
      )}

      {/* Pulsing glow shadow — desktop only, limited repeats */}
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
        className="relative rounded-xl border border-border bg-card p-6 text-center z-10 cursor-pointer overflow-hidden"
        style={skipFancy ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileHover={skipFancy ? undefined : { scale: 1.05 }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
      >
        {/* Shine sweep — desktop only */}
        {!skipFancy && <div className="counter-shine absolute inset-0 z-20 pointer-events-none rounded-xl" />}

        {/* Ring pulse on done */}
        <AnimatePresence>
          {done && !reducedMotion && (
            <motion.div
              className="absolute inset-0 rounded-xl z-10 pointer-events-none"
              initial={{ opacity: 0.6, scale: 0.8 }}
              animate={{ opacity: 0, scale: 1.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              style={{ border: "2px solid hsl(var(--primary) / 0.4)" }}
            />
          )}
        </AnimatePresence>

        {/* Number — pulse limited to 3 repeats */}
        <motion.div
          className="font-heading text-4xl md:text-5xl font-bold text-primary"
          animate={done && !reducedMotion ? { scale: [1, 1.08, 1] } : {}}
          transition={done && !reducedMotion ? { duration: 3, repeat: 3, ease: "easeInOut" } : {}}
        >
          {count.toLocaleString()}
          <AnimatePresence>
            {suffix && done && (
              <motion.span
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{ opacity: 1, scale: reducedMotion ? 1 : [0.3, 1.5, 0.9, 1.1, 1] }}
                transition={{ type: "spring", stiffness: 400, damping: 8 }}
              >
                {suffix}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Label */}
        <motion.p
          className="mt-2 text-sm text-muted-foreground font-medium"
          initial={{ opacity: reducedMotion ? 1 : 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.1 + 0.3, duration: 0.4 }}
        >
          {label}
        </motion.p>
      </motion.div>
    </motion.div>
  );
};

export default Counter;
