import { formatMonth } from '../lib'
import styles from './CatalogFilters.module.css'

export function CatalogFilters({
  filters,
  months,
  regions,
  resultCount,
  totalCount,
  onChange,
  onReset,
}) {
  const hasFilters = Boolean(filters.query || filters.region || filters.month)
  const resultLabel = resultCount === totalCount && !hasFilters
    ? `Все маршруты · ${totalCount}`
    : `Найдено: ${resultCount} из ${totalCount}`

  return (
    <section className={styles.filters} aria-label="Поиск и фильтры">
      <div className={styles.grid}>
        <div className={`${styles.field} ${styles.searchField}`}>
          <label htmlFor="train-search">Название поезда</label>
          <div className={styles.search}>
            <span aria-hidden="true" className={styles.searchIcon} />
            <input
              id="train-search"
              type="search"
              value={filters.query}
              placeholder="Например, Карелия"
              autoComplete="off"
              onChange={(event) => onChange('query', event.target.value)}
            />
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="region-filter">Регион</label>
          <select
            id="region-filter"
            value={filters.region}
            onChange={(event) => onChange('region', event.target.value)}
          >
            <option value="">Все регионы</option>
            {regions.map((region) => <option key={region} value={region}>{region}</option>)}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="month-filter">Месяц отправления</label>
          <select
            id="month-filter"
            value={filters.month}
            onChange={(event) => onChange('month', event.target.value)}
          >
            <option value="">Все месяцы</option>
            {months.map((month) => <option key={month} value={month}>{formatMonth(month)}</option>)}
          </select>
        </div>
      </div>

      <div className={styles.summary} aria-live="polite">
        <span>{resultLabel}</span>
        <button
          className={`${styles.reset}${hasFilters ? '' : ` ${styles.resetHidden}`}`}
          type="button"
          onClick={onReset}
          disabled={!hasFilters}
        >
          Сбросить фильтры
        </button>
      </div>
    </section>
  )
}
