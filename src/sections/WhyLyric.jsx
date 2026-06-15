import { motion, useTransform } from 'motion/react';
import Reveal from '../components/Reveal';
import { useTilt } from '../hooks/useTilt';
import './why.css';

const reasons = [
  {
    title: 'Direct-Trade Sourcing',
    text: 'We pay growers up to 40% above fair-trade minimums and visit every farm we work with at least once a year.',
    icon: '◐',
  },
  {
    title: 'Roasted to Order',
    text: 'Nothing sits on a shelf. Your beans are roasted within 48 hours of shipping, peak freshness guaranteed.',
    icon: '◓',
  },
  {
    title: 'Carbon-Conscious',
    text: 'From compostable packaging to offset shipping, every bag is designed with the planet in mind.',
    icon: '◑',
  },
  {
    title: 'Taste Guarantee',
    text: "Not in love with your first bag? We'll replace it or refund you — no questions, no hassle.",
    icon: '◒',
  },
];

const gridVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 44, rotateX: 22 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

export default function WhyLyric() {
  return (
    <section id="why" className="section why">
      <div className="container">
        <Reveal className="why__head">
          <span className="eyebrow">Why Choose Lyric</span>
          <h2 className="why__title">
            Crafted with care, <em>cup to source</em>
          </h2>
        </Reveal>

        <motion.div
          className="why__grid"
          variants={gridVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          style={{ perspective: '900px' }}
        >
          {reasons.map((r) => (
            <WhyCard key={r.title} reason={r} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function WhyCard({ reason: r }) {
  const { ref, rotateX, rotateY, glareX, glareY, onMouseMove, onMouseLeave } =
    useTilt({ maxAngle: 10, stiffness: 200, damping: 24 });

  const glare = useTransform(
    [glareX, glareY],
    ([gx, gy]) =>
      `radial-gradient(ellipse 55% 45% at ${gx}% ${gy}%, rgba(255,248,220,0.14), transparent 68%)`
  );

  return (
    <motion.div
      ref={ref}
      className="why-card"
      variants={itemVariants}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d', willChange: 'transform', position: 'relative', overflow: 'hidden' }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      {/* glare sheen */}
      <motion.div
        style={{
          position: 'absolute', inset: 0, borderRadius: 20,
          background: glare, pointerEvents: 'none', mixBlendMode: 'screen', zIndex: 0,
        }}
      />

      {/* content lifted in Z */}
      <div style={{ position: 'relative', zIndex: 1, transform: 'translateZ(14px)', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <span className="why-card__icon">{r.icon}</span>
        <h3 className="why-card__title">{r.title}</h3>
        <p className="why-card__text">{r.text}</p>
      </div>
    </motion.div>
  );
}
