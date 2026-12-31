import { Outlet } from 'react-router-dom'
import Container from '../components/common/Container.jsx'
import BrandLogo from '../components/common/BrandLogo.jsx'

function AdminLayout() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Container className="header-content">
          <a className="wordmark" href="/" aria-label="AngelicPicks home">
            <BrandLogo />
          </a>
          <span className="admin-label">Admin</span>
        </Container>
      </header>
      <main className="page-main">
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout
