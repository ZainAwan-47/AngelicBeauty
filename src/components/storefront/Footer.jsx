import { ArrowUpRight } from 'lucide-react'
import Container from '../common/Container.jsx'
import BrandLogo from '../common/BrandLogo.jsx'
import SectionLink from '../common/SectionLink.jsx'
import { whatsappContactUrl } from '../../utils/whatsapp.js'

function Footer({ categories }) {
  return (
    <footer className="site-footer">
      <Container>
        <div className="footer-main">
          <div className="footer-brand">
            <SectionLink className="wordmark" to="/" aria-label="AngelicPicks home">
              <BrandLogo />
            </SectionLink>
            <p>A considered collection for the rituals that feel like your own.</p>
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">
            <div className="footer-nav-group">
              <h2>Explore</h2>
              <SectionLink to="/">Home</SectionLink>
              <SectionLink to="/shop">Shop All</SectionLink>
              <SectionLink to="/categories">All categories</SectionLink>
            </div>
            <div className="footer-nav-group">
              <h2>Categories</h2>
              {categories.map((category) => (
                <SectionLink
                  key={category.id}
                  to={`/categories/${encodeURIComponent(category.id)}`}
                >
                  {category.name}
                </SectionLink>
              ))}
            </div>
          </nav>

          <div className="footer-contact">
            <h2>Here to help</h2>
            <a href={whatsappContactUrl} target="_blank" rel="noreferrer">
              Contact us on WhatsApp
              <ArrowUpRight aria-hidden="true" size={15} />
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} AngelicPicks</span>
          <span>Made for your everyday ritual.</span>
        </div>
      </Container>
    </footer>
  )
}

export default Footer
