import { useEffect, useMemo, useRef } from 'react'
import {
  formatDate,
  formatDuration,
  formatExcursions,
  formatPrice,
  formatStops,
  getRouteSummary,
  upcomingDepartures,
} from '../lib'
import { DepartureCalendar } from './DepartureCalendar'
import styles from './TrainDrawer.module.css'

export function TrainDrawer({
  train,
  preferredMonth,
  requestedDate,
  onSelectDate,
  onDismiss,
}) {
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)
  const departures = useMemo(() => upcomingDepartures(train.departures), [train.departures])
  const selectedDeparture = departures.find(({ value }) => value === requestedDate)
    ?? departures.find(({ value }) => !preferredMonth || value.startsWith(preferredMonth))
    ?? departures[0]
  const route = getRouteSummary(train.route)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    dialog.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (selectedDeparture && requestedDate !== selectedDeparture.value) {
      onSelectDate(selectedDeparture.value)
    }
  }, [onSelectDate, requestedDate, selectedDeparture])

  function close() {
    dialogRef.current?.close()
  }

  return (
    <dialog
      className={styles.root}
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby="train-drawer-title"
      onClose={onDismiss}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Tab' && !event.shiftKey && event.target === event.currentTarget) {
          event.preventDefault()
          closeButtonRef.current?.focus()
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className={styles.panel}>
        <header className={styles.topbar}>
          <div><span>Туристский поезд</span><strong>{train.name}</strong></div>
          <button
            ref={closeButtonRef}
            className={styles.close}
            type="button"
            onClick={close}
            aria-label="Закрыть"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className={styles.scroll}>
          <TrainOverview train={train} route={route} />

          <section className={styles.calendarSection} aria-label="Выбор даты отправления">
            <DepartureCalendar
              departures={departures}
              selectedDate={selectedDeparture?.value ?? ''}
              onSelect={onSelectDate}
            />
            <p className={styles.purchaseNote}>
              Наличие и окончательная стоимость подтверждаются на сайте перевозчика.
            </p>
          </section>

          {train.description && (
            <section className={styles.aboutSection}>
              <span className={styles.sectionIndex}>01</span>
              <div><h3>О путешествии</h3><p>{train.description}</p></div>
            </section>
          )}

          <RouteTimeline route={train.route} isCircular={route.isCircular} />
          <ExcursionList excursions={train.excursions} />
        </div>

        <BookingBar train={train} selectedDeparture={selectedDeparture} />
      </div>
    </dialog>
  )
}

function TrainOverview({ train, route }) {
  return (
    <section className={styles.hero}>
      <span className={styles.region}>{train.region || 'Россия'}</span>
      <h2 id="train-drawer-title">{train.name}</h2>
      <p className={styles.routeLabel}>{route.label}</p>
      {route.stops && <p className={styles.stops}>Через {route.stops}</p>}
      <div className={styles.facts}>
        <span>{formatDuration(train.durationDays)}</span>
        <span>{train.route.length > 1 ? formatStops(train.route.length - 1) : 'Маршрут уточняется'}</span>
        <span>{formatExcursions(train.excursions.length)}</span>
      </div>
      {Array.isArray(train.tags) && train.tags.length > 0 && (
        <ul className={styles.tags} role="list" aria-label="Темы поездки">
          {train.tags.map((tag) => <li key={tag}>{tag}</li>)}
        </ul>
      )}
    </section>
  )
}

function RouteTimeline({ route, isCircular }) {
  return (
    <section className={styles.routeSection}>
      <span className={styles.sectionIndex}>02</span>
      <div>
        <h3>Маршрут по дням</h3>
        <ol className={styles.route}>
          {route.map((city, index) => (
            <li key={`${city}-${index}`}>
              <span className={styles.routeMarker}>{String(index + 1).padStart(2, '0')}</span>
              <div>
                <strong>{city}</strong>
                {isCircular && index === route.length - 1 && (
                  <span>Возвращение в город отправления</span>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function ExcursionList({ excursions }) {
  if (excursions.length === 0) return null

  return (
    <section className={styles.excursionsSection}>
      <span className={styles.sectionIndex}>03</span>
      <div>
        <h3>Входит в программу</h3>
        <ol className={styles.excursions}>
          {excursions.map((excursion, index) => (
            <li key={`${excursion}-${index}`}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              {excursion}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function BookingBar({ train, selectedDeparture }) {
  return (
    <footer className={styles.booking}>
      <div className={styles.selection} aria-live="polite">
        <span>{selectedDeparture ? 'Выбрано отправление' : 'Дата отправления'}</span>
        <strong>{selectedDeparture ? formatDate(selectedDeparture.date) : 'Выберите дату'}</strong>
      </div>
      <div className={styles.price}>
        <span>Стоимость</span>
        <strong>{formatPrice(train.priceFrom)}</strong>
      </div>
      {train.buyUrl && selectedDeparture ? (
        <a className="button button--primary" href={train.buyUrl} target="_blank" rel="noopener noreferrer">
          На сайт РЖД <span aria-hidden="true">↗</span>
        </a>
      ) : <span className="button button--disabled">Дата недоступна</span>}
    </footer>
  )
}
