import Container from './Container.jsx'

export function CatalogLoading({ label = 'Loading collection' }) {
  return (
    <Container>
      <p className="catalog-loading" role="status" aria-live="polite">
        <span className="catalog-loading-mark" aria-hidden="true" />
        {label}
      </p>
    </Container>
  )
}

export function CatalogError({ error, label = 'The collection could not be loaded.' }) {
  return (
    <Container>
      <section className="catalog-empty-state catalog-error-state" role="alert">
        <p className="eyebrow">Connection issue</p>
        <h1>{label}</h1>
        <p>{error?.message ?? 'Please try again in a moment.'}</p>
      </section>
    </Container>
  )
}
