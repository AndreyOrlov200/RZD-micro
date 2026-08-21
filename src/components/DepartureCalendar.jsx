import { useEffect, useMemo, useState } from 'react'
import { buildCalendarMonth, formatDate, formatMonth } from '../lib'
import styles from './DepartureCalendar.module.css'

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export function DepartureCalendar({ departures, selectedDate, onSelect }) {
  const months = useMemo(() => [...new Set(departures.map(({ value }) => value.slice(0, 7)))], [departures])
  const availableDates = useMemo(() => new Set(departures.map(({ value }) => value)), [departures])
  const selectedMonth = selectedDate.slice(0, 7)
  const [monthIndex, setMonthIndex] = useState(() => Math.max(0, months.indexOf(selectedMonth)))

  useEffect(() => {
    const nextIndex = months.indexOf(selectedMonth)
    setMonthIndex(nextIndex >= 0 ? nextIndex : 0)
  }, [months, selectedMonth])

  const visibleMonth = months[Math.min(monthIndex, months.length - 1)] ?? ''
  const calendar = buildCalendarMonth(visibleMonth)

  if (!calendar) {
    return (
      <div className={styles.empty}>
        Новых отправлений пока нет. Даты появятся после обновления расписания.
      </div>
    )
  }

  return (
    <div className={styles.calendar}>
      <div className={styles.header}>
        <div><span>Выберите отправление</span><h3>{formatMonth(visibleMonth)}</h3></div>
        <div className={styles.nav} aria-label="Переключение месяца">
          <button
            type="button"
            onClick={() => setMonthIndex((value) => Math.max(0, value - 1))}
            disabled={monthIndex === 0}
            aria-label="Предыдущий месяц с отправлениями"
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            onClick={() => setMonthIndex((value) => Math.min(months.length - 1, value + 1))}
            disabled={monthIndex >= months.length - 1}
            aria-label="Следующий месяц с отправлениями"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <div className={styles.weekdays} aria-hidden="true">
        {weekdays.map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className={styles.grid}>
        {calendar.cells.map((day, index) => {
          if (day === null) return <span className={styles.blank} key={`blank-${index}`} />

          const value = `${calendar.year}-${String(calendar.monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          if (!availableDates.has(value)) {
            return <span className={`${styles.day} ${styles.disabledDay}`} key={value}>{day}</span>
          }

          const date = new Date(calendar.year, calendar.monthIndex, day)
          return (
            <button
              className={`${styles.day} ${styles.availableDay}${selectedDate === value ? ` ${styles.selectedDay}` : ''}`}
              type="button"
              key={value}
              onClick={() => onSelect(value)}
              aria-pressed={selectedDate === value}
              aria-label={`${formatDate(date)}, доступное отправление`}
            >
              {day}
            </button>
          )
        })}
      </div>
      <div className={styles.legend}><span /> Доступные даты отправления</div>
    </div>
  )
}
