import { ArrowUpRight } from 'lucide-react'
import Container from '../common/Container.jsx'
import SectionLink from '../common/SectionLink.jsx'

function Footer({ categories }) {
  return (
    <footer className="site-footer">
      <Container>
        <div className="footer-main">
          <div className="footer-brand">
            <SectionLink className="wordmark" to="/" aria-label="AngelicBeauty home">
              AngelicBeauty
            </SectionLink>
            <p>A considered collection for the rituals that feel like your own.</p>
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">
            <div className="footer-nav-group">
              <h2>Explore</h2>
              <SectionLink to="/">Home</SectionLink>
              <SectionLink to="/#featured">Shop All</SectionLink>
            </div>
            <div className="footer-nav-group">
              <h2>Categories</h2>
              {categories.map((category) => (
                <SectionLink key={category.id} to="/#categories">
                  {category.name}
                </SectionLink>
              ))}
            </div>
          </nav>

          <div className="footer-contact">
            <h2>Here to help</h2>
            <span>
              WhatsApp contact coming soon
              <ArrowUpRight aria-hidden="true" size={15} />
            </span>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} AngelicBeauty</span>
          <span>Made for your everyday ritual.</span>
        </div>
      </Container>
    </footer>
  )
}

export default Footer
