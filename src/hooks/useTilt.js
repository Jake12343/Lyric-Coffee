import { useRef, useCallback } from 'react';
import { useMotionValue, useSpring } from 'motion/react';

/**
 * Returns { ref, rotateX, rotateY, glareX, glareY, onMouseMove, onMouseLeave }
 * where rotateX/Y are spring-backed MotionValues you can plug into `motion.div style={}`.
 *
 * @param {number} maxAngle  Max tilt degrees (default 14)
 * @param {number} stiffness Spring stiffness (default 140)
 * @param {number} damping   Spring damping   (default 18)
 */
export function useTilt({ maxAngle = 14, stiffness = 140, damping = 18 } = {}) {
  const ref = useRef(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const rotateX = useSpring(rawX, { stiffness, damping });
  const rotateY = useSpring(rawY, { stiffness, damping });

  // 0-100 values for the glare overlay gradient position
  const glareX = useSpring(useMotionValue(50), { stiffness: 100, damping: 20 });
  const glareY = useSpring(useMotionValue(50), { stiffness: 100, damping: 20 });

  const onMouseMove = useCallback((e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);   // -1 → 1
    const dy = (e.clientY - cy) / (rect.height / 2);  // -1 → 1
    rawX.set(-dy * maxAngle);  // mouse down → tilt toward viewer (positive rotateX)
    rawY.set(dx * maxAngle);
    glareX.set(50 + dx * 50);
    glareY.set(50 + dy * 50);
  }, [maxAngle, rawX, rawY, glareX, glareY]);

  const onMouseLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
    glareX.set(50);
    glareY.set(50);
  }, [rawX, rawY, glareX, glareY]);

  return { ref, rotateX, rotateY, glareX, glareY, onMouseMove, onMouseLeave };
}
