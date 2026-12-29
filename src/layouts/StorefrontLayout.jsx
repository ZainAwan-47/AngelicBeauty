import { Outlet } from 'react-router-dom'
import Container from '../components/common/Container.jsx'

function StorefrontLayout() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Container>
          <a className="wordmark" href="/" aria-label="AngelicBeauty home">
            AngelicBeauty
          </a>
        </Container>
      </header>
      <main className="page-main">
        <Outlet />
      </main>
    </div>
  )
}

export default StorefrontLayout
