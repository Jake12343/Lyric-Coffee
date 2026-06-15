import { motion } from 'motion/react';
import Reveal from '../components/Reveal';
import { useTilt } from '../hooks/useTilt';
import './story.css';

const milestones = [
  { year: '2014', text: 'Founded in a 200 sq. ft. roastery with one drum roaster and a single origin from Huila.' },
  { year: '2018', text: 'Began direct-trade partnerships with farms across Ethiopia, Colombia, and Brazil.' },
  { year: '2023', text: 'Opened our flagship roastery & tasting room, roasting over 40,000 lbs a year.' },
];

export default function Story() {
  const { ref, rotateX, rotateY, glareX, glareY, onMouseMove, onMouseLeave } =
    useTilt({ maxAngle: 8, stiffness: 80, damping: 16 });

  return (
    <section id="story" className="section story">
      <div className="container story__inner">

        {/* 3-D tilt photo frame */}
        <Reveal className="story__visual" y={50} rotateX={20}>
          <motion.div
            ref={ref}
            className="story__frame"
            style={{ perspective: '800px' }}
            onMouseMove={onMouseMove}
            onMouseLeave={onMouseLeave}
          >
            <div className="story__frame-glow" />

            <motion.div
              className="story__photo"
              style={{
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
                willChange: 'transform',
              }}
            >
              <div className="story__photo-texture" />

              {/* floating caption layer pushed forward in Z */}
              <motion.span
                className="story__photo-caption"
                style={{ transform: 'translateZ(30px)' }}
              >
                Our roastery — Portland, OR
              </motion.span>
            </motion.div>

            {/* badge floats even further forward */}
            <motion.div
              className="story__badge"
              style={{ transformStyle: 'preserve-3d' }}
              whileHover={{ scale: 1.06, translateZ: 20 }}
              transition={{ type: 'spring', stiffness: 200, damping: 18 }}
            >
              <strong>12</strong>
              <span>Years roasting</span>
            </motion.div>
          </motion.div>
        </Reveal>

        <div className="story__content">
          <Reveal>
            <span className="eyebrow">Our Story</span>
            <h2 className="story__title">
              Brewed from a love of <em>slow mornings</em>
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="story__lead">
              Lyric Coffee began with a simple idea: that coffee should be an
              experience to savor, not a routine to rush through. We travel to
              the farms we source from, build relationships that last decades,
              and roast in small batches so every cup tells the story of where
              it came from.
            </p>
          </Reveal>

          <div className="story__timeline">
            {milestones.map((m, i) => (
              <Reveal key={m.year} delay={0.12 * i} className="story__milestone">
                <span className="story__year">{m.year}</span>
                <span className="story__line" />
                <p className="story__text">{m.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
