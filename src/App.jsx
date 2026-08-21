import { useCallback, useEffect, useMemo, useRef } from 'react'
import { CatalogFilters } from './components/CatalogFilters'
import { Pagination } from './components/Pagination'
import { SiteHeader } from './components/SiteHeader'
import { StatusBlock } from './components/StatusBlock'
import { TrainCard } from './components/TrainCard'
import { TrainDrawer } from './components/TrainDrawer'
import { useCatalogUrl } from './hooks/useCatalogUrl'
import { useTrains } from './hooks/useTrains'
import { filterTrains, getMonths, getRegions } from './lib'
import styles from './App.module.css'

const PAGE_SIZE = 5

export function App() {
  const trainListRef = useRef(null)
  const { trains, loading, error, reload } = useTrains()
  const {
    url,
    setFilter,
    resetFilters,
    setPage,
    openTrain,
    closeTrain,
    selectDate,
    clearTrain,
  } = useCatalogUrl()

  const filters = useMemo(() => ({
    query: url.query,
    region: url.region,
    month: url.month,
  }), [url.month, url.query, url.region])
  const regions = useMemo(() => getRegions(trains), [trains])
  const months = useMemo(() => getMonths(trains), [trains])
  const visibleTrains = useMemo(
    () => filterTrains(trains, filters),
    [filters, trains],
  )
  const requestedPage = /^\d+$/.test(url.page) && Number.isSafeInteger(Number(url.page))
    ? Math.max(1, Number(url.page))
    : 1
  const totalPages = Math.max(1, Math.ceil(visibleTrains.length / PAGE_SIZE))
  const currentPage = Math.min(requestedPage, totalPages)
  const pageStart = (currentPage - 1) * PAGE_SIZE
  const pageTrains = visibleTrains.slice(pageStart, pageStart + PAGE_SIZE)
  const selectedTrain = trains.find(({ id }) => id === url.train) ?? null

  const changePage = useCallback((page) => {
    setPage(page)
    window.requestAnimationFrame(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      trainListRef.current?.focus({ preventScroll: true })
      trainListRef.current?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    })
  }, [setPage])

  useEffect(() => {
    document.title = selectedTrain
      ? `${selectedTrain.name} — Турпоезда`
      : 'Турпоезда — путешествия по России'
  }, [selectedTrain])

  useEffect(() => {
    if (!loading && !error && url.train && !selectedTrain) clearTrain()
  }, [clearTrain, error, loading, selectedTrain, url.train])

  useEffect(() => {
    const canonicalPage = currentPage > 1 ? String(currentPage) : ''
    if (!loading && !error && url.page !== canonicalPage) {
      setPage(currentPage, { replace: true })
    }
  }, [currentPage, error, loading, setPage, url.page])

  return (
    <>
      <SiteHeader />
      <main className={`container ${styles.catalog}`}>
        <header className={styles.intro}>
          <p className="eyebrow">Железнодорожные круизы · 2026–2027</p>
          <h1>Туристские поезда по России</h1>
          <p>Сравните маршруты и стоимость. Доступные отправления выбираются прямо в карточке поездки.</p>
        </header>

        {!loading && !error && (
          <CatalogFilters
            filters={filters}
            months={months}
            regions={regions}
            resultCount={visibleTrains.length}
            totalCount={trains.length}
            onChange={setFilter}
            onReset={resetFilters}
          />
        )}

        {loading && <StatusBlock title="Загружаем расписание" text="Это займёт несколько секунд." />}

        {error && (
          <StatusBlock title="Расписание недоступно" text={error}>
            <button className="button button--secondary" type="button" onClick={reload}>
              Повторить
            </button>
          </StatusBlock>
        )}

        {!loading && !error && visibleTrains.length > 0 && (
          <>
            <section
              className={styles.trainList}
              id="train-list"
              ref={trainListRef}
              tabIndex={-1}
              aria-label={`Список туристских поездов, страница ${currentPage} из ${totalPages}`}
            >
              {pageTrains.map((train, index) => (
                <TrainCard
                  key={`${train.id}-${pageStart + index}`}
                  train={train}
                  month={url.month}
                  onOpen={(date) => openTrain(train.id, date)}
                />
              ))}
            </section>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onChange={changePage}
            />
          </>
        )}

        {!loading && !error && visibleTrains.length === 0 && (
          <StatusBlock
            title="Поездов по этим условиям не найдено"
            text="Попробуйте изменить регион, месяц или формулировку поиска."
          >
            <button className="button button--secondary" type="button" onClick={resetFilters}>
              Показать все поезда
            </button>
          </StatusBlock>
        )}
      </main>

      <footer className={styles.siteFooter}>
        <div className="container">Данные о маршрутах и стоимости актуальны на момент публикации.</div>
      </footer>

      {selectedTrain && (
        <TrainDrawer
          key={selectedTrain.id}
          train={selectedTrain}
          preferredMonth={url.month}
          requestedDate={url.date}
          onSelectDate={selectDate}
          onDismiss={closeTrain}
        />
      )}
    </>
  )
}
