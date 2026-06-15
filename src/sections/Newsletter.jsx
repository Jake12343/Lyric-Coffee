import { useState } from 'react';
import { motion } from 'motion/react';
import Reveal from '../components/Reveal';
import CoffeeBean from '../components/CoffeeBean';
import './newsletter.css';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  }; 

  return (
    <section id="newsletter" className="section newsletter">
      <div className="container newsletter__inner">
        <motion.div
          className="newsletter__bean newsletter__bean--1"
          animate={{ y: [0, -18, 0], rotate: [0, 14, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        >
          <CoffeeBean color="#c9a878" />
        </motion.div>
        <motion.div
          className="newsletter__bean newsletter__bean--2"
          animate={{ y: [0, 16, 0], rotate: [0, -16, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        >
          <CoffeeBean color="#b9784f" />
        </motion.div>

        <Reveal className="newsletter__panel">
          <span className="eyebrow" style={{ justifyContent: 'center' }}>Stay in the loop</span>
          <h2 className="newsletter__title">
            Get 15% off your first bag, <em>and first taste of new roasts</em>
          </h2>
          <p className="newsletter__sub">
            Join our list for brewing guides, early access to limited releases,
            and stories from the farms we work with. No spam — just good coffee.
          </p>

          {submitted ? (
            <motion.div
              className="newsletter__success"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              You're on the list — check your inbox for your code.
            </motion.div>
          ) : (
            <form className="newsletter__form" onSubmit={handleSubmit}>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address"
              />
              <motion.button
                type="submit"
                className="btn btn-primary"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                Get My Code
              </motion.button>
            </form>
          )}
          <p className="newsletter__fineprint">No spam. Unsubscribe anytime.</p>
        </Reveal>
      </div>
    </section>
  );
}
