import { Outlet } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import Container from '../components/common/Container.jsx'
import BrandLogo from '../components/common/BrandLogo.jsx'
import {
  getSession,
  isCurrentUserAdmin,
  signIn,
  signOut,
} from '../services/adminService.js'

function AdminLayout() {
  const [session, setSession] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let isActive = true

    async function loadSession() {
      try {
        const nextSession = await getSession()
        if (!isActive) return
        setSession(nextSession)
        setIsAdmin(nextSession ? await isCurrentUserAdmin() : false)
      } catch (nextError) {
        if (isActive) setError(nextError.message)
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    loadSession()
    const authSubscription = supabase?.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!isActive) return
      setSession(nextSession)
      setIsLoading(true)
      try {
        setIsAdmin(nextSession ? await isCurrentUserAdmin() : false)
      } catch (nextError) {
        setError(nextError.message)
        setIsAdmin(false)
      } finally {
        setIsLoading(false)
      }
    })

    return () => {
      isActive = false
      authSubscription?.data.subscription.unsubscribe()
    }
  }, [])

  async function handleSignInSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      await signIn(email, password)
    } catch (nextError) {
      setError(nextError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSignOut() {
    setError('')
    try {
      await signOut()
    } catch (nextError) {
      setError(nextError.message)
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <Container className="header-content">
          <a className="wordmark" href="/" aria-label="AngelicPicks home">
            <BrandLogo />
          </a>
          <span className="admin-label">Admin</span>
          {session && (
            <button className="text-button" type="button" onClick={handleSignOut}>
              Sign out
            </button>
          )}
        </Container>
      </header>
      <main className="page-main">
        {isLoading ? (
          <Container>
            <p className="catalog-loading" role="status">Checking admin access</p>
          </Container>
        ) : !session ? (
          <Container>
            <form className="admin-auth-card" onSubmit={handleSignInSubmit}>
              <p className="eyebrow">Admin access</p>
              <h1>Sign in</h1>
              <label>
                Email
                <input
                  type="email"
                  value={email}
                  autoComplete="email"
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={password}
                  autoComplete="current-password"
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </label>
              {error && <p className="admin-error" role="alert">{error}</p>}
              <button
                className="button button--primary"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </Container>
        ) : !isAdmin ? (
          <Container>
            <section className="admin-auth-card" role="alert">
              <p className="eyebrow">Unauthorized</p>
              <h1>This account does not have admin access.</h1>
              <button className="button button--secondary" type="button" onClick={handleSignOut}>
                Sign out
              </button>
            </section>
          </Container>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  )
}

export default AdminLayout
