import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../../components/common/Container.jsx'

function NotFoundPage() {
  return (
    <Container>
      <section className="detail-not-found" role="status">
        <p className="eyebrow">Page not found</p>
        <h1>This page could not be found.</h1>
        <p>The page may have moved or the address may be incorrect.</p>
        <Link className="button button--primary" to="/shop">
          <ArrowLeft aria-hidden="true" size={17} />
          Return to shop
        </Link>
      </section>
    </Container>
  )
}

export default NotFoundPage
