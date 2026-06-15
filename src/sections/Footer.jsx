import './footer.css';

const columns = [
  {
    title: 'Shop',
    links: ['All Coffee', 'Subscriptions', 'Gear & Brewers', 'Gift Cards'],
  },
  {
    title: 'Company',
    links: ['Our Story', 'Sourcing', 'Sustainability', 'Wholesale'],
  },
  { 
    title: 'Support',
    links: ['Brew Guides', 'FAQ', 'Shipping', 'Contact Us'],
  },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <a href="#top" className="footer__logo">
              Lyric <span>Coffee</span>
            </a>
            <p className="footer__tagline">
              Specialty coffee, ethically sourced and roasted in small batches
              for moments worth lingering over.
            </p>
            <div className="footer__social">
              <a href="#" aria-label="Instagram">IG</a>
              <a href="#" aria-label="Twitter / X">X</a>
              <a href="#" aria-label="TikTok">TT</a>
            </div>
          </div>

          <div className="footer__columns">
            {columns.map((col) => (
              <div key={col.title} className="footer__column">
                <h4>{col.title}</h4>
                <ul>
                  {col.links.map((l) => (
                    <li key={l}>
                      <a href="#">{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="footer__bottom">
          <p>&copy; {new Date().getFullYear()} Lyric Coffee Co. All rights reserved.</p>
          <div className="footer__legal">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
