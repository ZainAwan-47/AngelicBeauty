function createProductNavigationState(location) {
  return {
    from: {
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      key: location.key,
    },
  }
}

export default createProductNavigationState
