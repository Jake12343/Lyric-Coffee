import { motion } from 'motion/react';
import './fallingPattern.css';

/**
 * Falling-dots backdrop themed to Lyric's espresso/cream palette.
 * A single repeating gradient translated via `transform` (compositor-only —
 * cheap even across a full-bleed hero), unlike animating `background-position`
 * across many gradient layers, which pegs the main thread.
 */
export function FallingPattern({
  color = 'var(--tan)',
  backgroundColor = 'var(--espresso-deep)',
  duration = 32,
  density = 1,
  className,
}) {
  const tile = 240 * density;

  const backgroundImage = [
    `radial-gradient(2px 60px at 40px 0, ${color}, transparent 70%)`,
    `radial-gradient(2px 60px at 140px 0, ${color}, transparent 70%)`,
    `radial-gradient(1.5px 1.5px at 90px ${tile / 2}px, ${color}, transparent 100%)`,
  ].join(', ');

  return (
    <div className={`falling-pattern ${className ?? ''}`} style={{ backgroundColor }}>
      <motion.div
        className="falling-pattern__dots"
        style={{
          backgroundImage,
          backgroundSize: `180px ${tile}px`,
        }}
        animate={{ y: [0, tile] }}
        transition={{ duration, ease: 'linear', repeat: Infinity }}
      />
      <div className="falling-pattern__overlay" />
    </div>
  );
}
