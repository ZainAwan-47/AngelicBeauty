import { useEffect, useState } from 'react'

function useCatalogResource(loader, dependencies = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isActive = true

    Promise.resolve()
      .then(() => {
        if (isActive) {
          setIsLoading(true)
          setError(null)
        }
        return loader()
      })
      .then((nextData) => {
        if (isActive) {
          setData(nextData)
        }
      })
      .catch((nextError) => {
        if (isActive) {
          setError(nextError)
          setData(null)
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false)
        }
      })

    return () => {
      isActive = false
    }
    // Loader closures are intentionally supplied by each page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies)

  return { data, error, isLoading }
}

export default useCatalogResource
