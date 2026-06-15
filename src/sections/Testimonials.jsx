import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Reveal from '../components/Reveal';
import './testimonials.css';

const testimonials = [
  {
    quote: "Lyric has completely changed my morning ritual. The Dawn Reserve tastes like jasmine tea and honey — I've never had coffee this nuanced.",
    name: 'Naomi R.',
    role: 'Subscriber since 2021',
  },
  {
    quote: "You can taste the care in every bag. Knowing exactly which farm it came from, and that the grower was paid fairly, makes the cup taste even better.",
    name: 'Devon K.',
    role: 'Café owner, Austin TX',
  },
  {
    quote: "I've tried a dozen specialty roasters. Lyric is the only one whose beans taste exactly the same — incredible — every single time.",
    name: 'Priya S.',
    role: 'Subscriber since 2019',
  },
];

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const active = testimonials[index];

  const go = (dir) => {
    setIndex((i) => (i + dir + testimonials.length) % testimonials.length);
  };

  return (
    <section id="testimonials" className="section testimonials">
      <div className="container">
        <Reveal className="testimonials__head">
          <span className="eyebrow">Testimonials</span>
          <h2 className="testimonials__title">
            Loved by coffee people, <em>everywhere</em>
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="testimonials__panel">
          <span className="testimonials__quote-mark">&ldquo;</span>

          <AnimatePresence mode="wait">
            <motion.blockquote
              key={index}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="testimonials__quote"
            >
              <p>{active.quote}</p>
              <footer>
                <strong>{active.name}</strong>
                <span>{active.role}</span>
              </footer>
            </motion.blockquote>
          </AnimatePresence>

          <div className="testimonials__controls">
            <div className="testimonials__dots">
              {testimonials.map((t, i) => (
                <button
                  key={t.name}
                  className={`testimonials__dot ${i === index ? 'is-active' : ''}`}
                  onClick={() => setIndex(i)}
                  aria-label={`Show testimonial from ${t.name}`}
                />
              ))}
            </div>
            <div className="testimonials__arrows">
              <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }} onClick={() => go(-1)} aria-label="Previous testimonial">
                &larr;
              </motion.button>
              <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }} onClick={() => go(1)} aria-label="Next testimonial">
                &rarr;
              </motion.button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
