import { motion, useTransform } from 'motion/react';
import CoffeeBean from '../components/CoffeeBean';
import Reveal from '../components/Reveal';
import { useTilt } from '../hooks/useTilt';
import './products.css';

const products = [
  {
    name: 'Warm December',
    origin: 'Honduras and Colombia',
    notes: 'A bright, easygoing coffee designed for savoring. The crisp, red apple acidity of the Honduran beans dances beautifully with the sweet, caramel undertones of the Colombian roast.',
    price: '$18.99',
    roast: 'Medium Roast',
    color: '#c9a878',
  },
  {
    name: 'Midnight Cardamom',
    origin: 'Huila, Colombia',
    notes: 'Dark Cocoa · Spice · Citrus',
    price: '$26',
    roast: 'Medium Roast',
    color: '#b9784f',
  },
  {
    name: 'Ember & Oak',
    origin: 'Minas Gerais, Brazil',
    notes: 'Hazelnut · Brown Sugar · Oak',
    price: '$22',
    roast: 'Dark Roast',
    color: '#3a2a1d',
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 60, rotateX: 18, scale: 0.94 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    rotateX: 0,
    scale: 1,
    transition: { duration: 0.9, delay: i * 0.14, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function Products() {
  return (
    <section id="products" className="section products">
      <div className="container">
        <Reveal className="products__head">
          <span className="eyebrow">Featured Coffee</span>
          <h2 className="products__title">
            Small batches. <em>Big character.</em>
          </h2>
          <p className="products__sub">
            Each bag is roasted to order in lots under forty pounds, so what
            arrives at your door is never more than a few days off the roaster.
          </p>
        </Reveal>

        <motion.div
          className="products__grid"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          style={{ perspective: '1000px' }}
        >
          {products.map((p, i) => (
            <TiltCard key={p.name} product={p} index={i} />
          ))}
        </motion.div>

        <Reveal delay={0.1} className="products__cta">
          <a href="#newsletter" className="btn btn-ghost">View Full Collection</a>
        </Reveal>
      </div>
    </section>
  );
}

function TiltCard({ product: p, index: i }) {
  const { ref, rotateX, rotateY, glareX, glareY, onMouseMove, onMouseLeave } =
    useTilt({ maxAngle: 12, stiffness: 180, damping: 22 });

  const glareBackground = useTransform(
    [glareX, glareY],
    ([gx, gy]) =>
      `radial-gradient(ellipse 60% 50% at ${gx}% ${gy}%, rgba(255,248,230,0.18), transparent 70%)`
  );

  return (
    <motion.article
      ref={ref}
      className="product-card"
      custom={i}
      variants={cardVariants}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      {/* glare sheen */}
      <motion.div
        className="product-card__glare"
        style={{ background: glareBackground }}
      />

      {/* content lifted in Z for parallax depth */}
      <div className="product-card__body" style={{ transform: 'translateZ(22px)' }}>
        <div className="product-card__art">
          <motion.div
            className="product-card__bean"
            whileHover={{ rotateY: 180, scale: 1.12 }}
            transition={{ type: 'spring', stiffness: 160, damping: 14 }}
          >
            <CoffeeBean color={p.color} />
          </motion.div>
          <span className="product-card__roast">{p.roast}</span>
        </div>

        <h3 className="product-card__name">{p.name}</h3>
        <p className="product-card__origin">{p.origin}</p>
        <p className="product-card__notes">{p.notes}</p>

        <div className="product-card__footer">
          <span className="product-card__price">{p.price}</span>
          <a href="#newsletter" className="product-card__link">
            Add to cart
            <span className="product-card__arrow">&rarr;</span>
          </a>
        </div>
      </div>
    </motion.article>
  );
}
