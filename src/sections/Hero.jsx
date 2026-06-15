import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import CoffeeBag from '../components/CoffeeBag';
import CoffeeBean from '../components/CoffeeBean';
import { FallingPattern } from '../components/FallingPattern';
import { OrbitRing, OrbitingBall } from '../components/Orbit';
import { useTilt } from '../hooks/useTilt';
import './hero.css';
 
// Orbit config — two rings at different radii, speeds, and tilt ratios
// rx = horizontal half-width, ry = vertical half-width (ry << rx = flat/horizontal plane)
const ORBITS = [
  // Main outer ring: 3 balls, spaced 120° apart (2π/3)
  {
    rx: 205, ry: 58,
    balls: [
      { phase: 0,              speed: 0.52, size: 13, color: 'rgba(255, 224, 148, 0.95)' },
      { phase: (2 * Math.PI) / 3, speed: 0.52, size: 10, color: 'rgba(220, 175, 100, 0.8)'  },
      { phase: (4 * Math.PI) / 3, speed: 0.52, size:  8, color: 'rgba(200, 155,  80, 0.7)'  },
    ],
  },
  // Inner ring: 2 balls, counter-rotating, different tilt
  {
    rx: 148, ry: 36,
    balls: [
      { phase: Math.PI / 4, speed: -0.78, size: 9,  color: 'rgba(255, 210, 120, 0.9)' },
      { phase: Math.PI + Math.PI / 4, speed: -0.78, size: 7, color: 'rgba(190, 140, 70, 0.65)' },
    ],
  },
];

export default function Hero() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bagY   = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const textY  = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const beansY = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const fade   = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const { ref: bagTiltRef, rotateX, rotateY, glareX, glareY,
          onMouseMove: onBagMove, onMouseLeave: onBagLeave } =
    useTilt({ maxAngle: 20, stiffness: 100, damping: 14 });

  return (
    <section id="top" className="hero" ref={sectionRef}>
      <div className="hero__pattern">
        <FallingPattern
          color="rgba(201, 168, 120, 0.5)"
          backgroundColor="var(--espresso-deep)"
          duration={120}
        />
      </div>
      <motion.div className="hero__glow" style={{ opacity: fade }} />

      <div className="container hero__inner">
        {/* ── copy ─────────────────────────────────────── */}
        <motion.div className="hero__copy" style={{ y: textY, opacity: fade }}>
          <motion.span
            className="eyebrow"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            Specialty &amp; Single Origin
          </motion.span>

          <motion.h1
            className="hero__headline"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            Coffee Worth <em>Lingering</em> Over
          </motion.h1>

          <motion.p
            className="hero__sub"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            Ethically sourced from small family farms and roasted in micro-batches,
            Lyric Coffee is made for slow mornings, quiet conversations, and the
            moments in between.
          </motion.p>

          <motion.div
            className="hero__actions"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
          >
            <a href="#products" className="btn btn-primary">Shop Coffee</a>
            <a href="#story" className="btn btn-ghost">Our Story</a>
          </motion.div>

          <motion.div
            className="hero__stats"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.9 }}
          >
            <div><strong>30+</strong><span>Origin partner farms</span></div>
            <div className="hero__stat-divider" />
            <div><strong>100%</strong><span>Direct trade sourcing</span></div>
            <div className="hero__stat-divider" />
            <div><strong>4.9★</strong><span>From 12,000+ drinkers</span></div>
          </motion.div>
        </motion.div>

        {/* ── visual ──────────────────────────────────── */}
        <div className="hero__visual">

          {/* ── orbit planes (behind bag by default via z-index) ── */}
          {ORBITS.map((orbit, oi) => (
            <OrbitRing
              key={oi}
              rx={orbit.rx}
              ry={orbit.ry}
              opacity={oi === 0 ? 0.24 : 0.16}
              style={{ zIndex: 1 }}
            />
          ))}

          {/* ── balls whose z-index switches as they pass behind/in-front ── */}
          {ORBITS.map((orbit, oi) =>
            orbit.balls.map((ball, bi) => (
              <OrbitingBall
                key={`${oi}-${bi}`}
                ballId={`${oi}-${bi}`}
                rx={orbit.rx}
                ry={orbit.ry}
                speed={ball.speed}
                phase={ball.phase}
                size={ball.size}
                color={ball.color}
                bagZIndex={3}
              />
            ))
          )}

          {/* ── bag at z-index 3 so balls thread in front and behind ── */}
          <motion.div
            ref={bagTiltRef}
            className="hero__tilt-scene"
            style={{ y: bagY, zIndex: 3 }}
            onMouseMove={onBagMove}
            onMouseLeave={onBagLeave}
          >
            <motion.div
              className="hero__tilt-card"
              style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
              initial={{ opacity: 0, scale: 0.82, rotateY: -18 }}
              animate={{
                opacity: 1,
                scale: 1,
                rotateY: 0,
                y: [0, -22, 0],
              }}
              transition={{
                opacity: { duration: 1, delay: 0.4 },
                scale:   { duration: 1.1, delay: 0.4, ease: [0.22, 1, 0.36, 1] },
                rotateY: { duration: 1.2, delay: 0.4, ease: [0.22, 1, 0.36, 1] },
                y: { duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1.6 },
              }}
            >
              <CoffeeBag className="hero__bag" />

              <motion.div
                className="hero__glare"
                style={{
                  background: useTransform(
                    [glareX, glareY],
                    ([gx, gy]) =>
                      `radial-gradient(ellipse 70% 60% at ${gx}% ${gy}%, rgba(255,245,220,0.22), transparent 72%)`
                  ),
                }}
              />
            </motion.div>
          </motion.div>

          {/* ── floating beans at z-index 5, always above everything ── */}
          <motion.div className="hero__beans" style={{ y: beansY, zIndex: 5 }}>
            <TumblingBean className="bean bean--1" delay={0}   duration={9}   rx={22}  ry={16}  rz={14}  />
            <TumblingBean className="bean bean--2" delay={1.1} duration={11}  rx={-18} ry={28}  rz={-20} color="#c9a878" />
            <TumblingBean className="bean bean--3" delay={0.5} duration={8}   rx={14}  ry={-22} rz={10}  />
            <TumblingBean className="bean bean--4" delay={2.1} duration={12}  rx={-24} ry={18}  rz={-14} color="#b9784f" />
            <TumblingBean className="bean bean--5" delay={0.3} duration={9.5} rx={20}  ry={-14} rz={24}  />
          </motion.div>
        </div>
      </div>

      <motion.div
        className="hero__scroll"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 1 }}
        style={{ opacity: fade }}
      >
        <span className="hero__scroll-line" />
        Scroll to explore
      </motion.div>
    </section>
  );
}

function TumblingBean({ className, delay, duration, rx, ry, rz, color }) {
  return (
    <motion.div
      className={className}
      style={{ transformStyle: 'preserve-3d' }}
      animate={{
        y:       [0, -28, 0],
        rotateX: [0, rx, 0],
        rotateY: [0, ry, 0],
        rotateZ: [0, rz, 0],
      }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      <CoffeeBean color={color} />
    </motion.div>
  );
}
