import { motion } from 'motion/react';

/**
 * Scroll-triggered reveal. Elements hinge into view: they start rotated
 * on the X axis (as if laid flat toward the viewer) and snap upright while
 * fading in. `perspective` on the parent makes the 3-D axis visible.
 */
export default function Reveal({
  children,
  delay = 0,
  y = 32,
  rotateX: startRotateX = 14,
  className,
}) {
  return (
    <motion.div
      className={className}
      style={{ transformStyle: 'preserve-3d' }}
      initial={{ opacity: 0, y, rotateX: startRotateX }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
