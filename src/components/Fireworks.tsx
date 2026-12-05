import { useMemo } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type Props = {
  /** Number of bursts rendered across the surface. */
  bursts?: number;
  /** Sparks per burst. */
  sparks?: number;
  /** Changing this value replays the animation. */
  playKey?: number | string;
  className?: string;
};

/**
 * Purely decorative CSS firework bursts. Colours come from semantic tokens so the
 * effect stays on-brand (institutional blue, green and gold).
 */
const Fireworks = ({ bursts = 3, sparks = 12, playKey = 0, className = "" }: Props) => {
  const reduced = useReducedMotion();

  const layout = useMemo(
    () =>
      Array.from({ length: bursts }, (_, b) => ({
        left: `${12 + ((b * 37) % 76)}%`,
        top: `${18 + ((b * 29) % 55)}%`,
        delay: b * 0.45,
        tone: ["hsl(var(--gold))", "hsl(var(--primary))", "hsl(var(--accent))"][b % 3],
        radius: 34 + (b % 3) * 16,
      })),
    [bursts]
  );

  if (reduced) return null;

  return (
    <div
      aria-hidden
      key={playKey}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {layout.map((burst, b) => (
        <div key={b} className="absolute" style={{ left: burst.left, top: burst.top }}>
          {Array.from({ length: sparks }).map((_, s) => (
            <span
              key={s}
              className="firework-spark"
              style={
                {
                  background: burst.tone,
                  boxShadow: `0 0 8px ${burst.tone}`,
                  ["--spark-angle" as string]: `${(360 / sparks) * s}deg`,
                  ["--spark-radius" as string]: `${burst.radius}px`,
                  animationDelay: `${burst.delay + (s % 3) * 0.05}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export default Fireworks;
