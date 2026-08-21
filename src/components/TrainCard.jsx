import {
  formatCompactDate,
  formatDepartures,
  formatDuration,
  formatExcursions,
  formatPrice,
  formatStops,
  getRouteSummary,
  isInMonth,
  upcomingDepartures,
} from '../lib'
import styles from './TrainCard.module.css'

export function TrainCard({ train, month, onOpen }) {
  const route = getRouteSummary(train.route)
  const departures = upcomingDepartures(train.departures)
    .filter(({ value }) => !month || isInMonth(value, month))
  const shownDepartures = departures.slice(0, departures.length > 3 ? 2 : 3)
  const hiddenCount = Math.max(0, departures.length - shownDepartures.length)

  return (
    <article className={styles.root}>
      <button
        className={styles.main}
        type="button"
        onClick={() => onOpen()}
        aria-label={`${train.name}. ${route.label}. Открыть программу`}
      >
        <span className={styles.routeMap} aria-hidden="true">
          <span className={styles.routeType}>{route.isCircular ? 'Кольцевой' : 'Маршрут'}</span>
          <span className={styles.routeOrigin}>{train.route[0] ?? 'Россия'}</span>
          <span className={styles.rail}><i /><i /><i /></span>
          <span className={styles.routeCount}>{formatStops(Math.max(0, train.route.length - 1))}</span>
        </span>

        <span className={styles.content}>
          <span className={styles.heading}>
            <span className={styles.region}>{train.region || 'Россия'}</span>
            <span className={styles.title}>{train.name}</span>
            <span className={styles.routeLabel}>{route.label}</span>
            {route.stops && <span className={styles.stops}>{route.stops}</span>}
          </span>
          <span className={styles.description}>{train.description}</span>
          <span className={styles.facts} aria-label="Параметры поездки">
            <span>{formatDuration(train.durationDays)}</span>
            {train.excursions.length > 0 && <span>{formatExcursions(train.excursions.length)}</span>}
          </span>
        </span>
      </button>

      <div className={styles.offer}>
        <div className={styles.priceBlock}>
          <span>Стоимость поездки</span>
          <strong>{formatPrice(train.priceFrom)}</strong>
        </div>

        <div className={styles.dates}>
          <span className={styles.datesLabel}>Доступные отправления</span>
          {shownDepartures.length > 0 ? (
            <div className={styles.dateRow}>
              {shownDepartures.map(({ value, date }) => (
                <button type="button" key={value} onClick={() => onOpen(value)}>
                  <time dateTime={value}>{formatCompactDate(date)}</time>
                </button>
              ))}
              {hiddenCount > 0 && (
                <button
                  className={styles.moreDates}
                  type="button"
                  onClick={() => onOpen()}
                  aria-label={`Показать ещё ${formatDepartures(hiddenCount)}`}
                >
                  +{hiddenCount}
                </button>
              )}
            </div>
          ) : <span className={styles.noDates}>Даты уточняются</span>}
        </div>

        <button className={styles.action} type="button" onClick={() => onOpen()}>
          Выбрать дату <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  )
}
