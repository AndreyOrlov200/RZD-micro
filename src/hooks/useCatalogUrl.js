import { useCallback, useEffect, useState } from 'react'

function readCatalogUrl() {
  const params = new URLSearchParams(window.location.search)

  return {
    query: params.get('q') ?? '',
    region: params.get('region') ?? '',
    month: params.get('month') ?? '',
    train: params.get('train') ?? '',
    date: params.get('date') ?? '',
    page: params.get('page') ?? '',
  }
}

export function useCatalogUrl() {
  const [url, setUrl] = useState(readCatalogUrl)

  useEffect(() => {
    const sync = () => setUrl(readCatalogUrl())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const write = useCallback((changes, { push = false, state = null } = {}) => {
    const params = new URLSearchParams(window.location.search)

    Object.entries(changes).forEach(([key, value]) => {
      const parameter = key === 'query' ? 'q' : key
      if (value) params.set(parameter, value)
      else params.delete(parameter)
    })

    const search = params.toString()
    const nextUrl = `${window.location.pathname}${search ? `?${search}` : ''}`
    if (push) window.history.pushState(state, '', nextUrl)
    else window.history.replaceState(window.history.state, '', nextUrl)
    setUrl(readCatalogUrl())
  }, [])

  const setFilter = useCallback((key, value) => {
    write({ [key]: value, train: '', date: '', page: '' })
  }, [write])

  const resetFilters = useCallback(() => {
    write({ query: '', region: '', month: '', train: '', date: '', page: '' })
  }, [write])

  const setPage = useCallback((page, { replace = false } = {}) => {
    write({ page: page > 1 ? String(page) : '' }, { push: !replace })
  }, [write])

  const openTrain = useCallback((train, date = '') => {
    write({ train, date }, { push: true, state: { drawerEntry: true } })
  }, [write])

  const closeTrain = useCallback(() => {
    if (window.history.state?.drawerEntry) window.history.back()
    else write({ train: '', date: '' })
  }, [write])

  const selectDate = useCallback((date) => {
    write({ date })
  }, [write])

  const clearTrain = useCallback(() => {
    write({ train: '', date: '' })
  }, [write])

  return {
    url,
    setFilter,
    resetFilters,
    setPage,
    openTrain,
    closeTrain,
    selectDate,
    clearTrain,
  }
}
