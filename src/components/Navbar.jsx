import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import './navbar.css';

const links = [
  { href: '#products', label: 'Coffee' },
  { href: '#story', label: 'Story' },
  { href: '#why', label: 'Why Lyric' },
  { href: '#testimonials', label: 'Reviews' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="container navbar__inner">
        <a href="#top" className="navbar__logo">
          Lyric <span>Coffee</span>
        </a>

        <nav className="navbar__links">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="navbar__actions">
          <a href="#newsletter" className="btn btn-primary navbar__cta">
            Shop Coffee
          </a>
          <button
            className={`navbar__burger ${open ? 'is-open' : ''}`}
            aria-label="Toggle menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      {open && (
        <motion.nav
          className="navbar__mobile"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.35 }}
        >
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <a href="#newsletter" className="btn btn-primary" onClick={() => setOpen(false)}>
            Shop Coffee
          </a>
        </motion.nav>
      )}
    </motion.header>
  );
}
