const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const compactDateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' })
const monthFormatter = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' })
const priceFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })
const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/

export function parseDate(value) {
  const match = datePattern.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null
}

export function validDepartures(values) {
  return values
    .map((value) => ({ value, date: parseDate(value) }))
    .filter(({ date }) => date)
    .sort((left, right) => left.date - right.date)
}

export function upcomingDepartures(values, today = new Date()) {
  const currentDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return validDepartures(values).filter(({ date }) => date >= currentDay)
}

export function isInMonth(value, month) {
  return /^\d{4}-\d{2}$/.test(month) && value.startsWith(`${month}-`)
}

export function getRouteSummary(route) {
  if (!route.length) return { label: 'Маршрут уточняется', stops: '', isCircular: false }
  if (route.length === 1) return { label: route[0], stops: '', isCircular: false }

  const start = route[0]
  const finish = route.at(-1)
  const isCircular = route.length > 2 && start === finish

  return {
    label: isCircular ? `Кольцевой маршрут · старт и финиш: ${start}` : `${start} → ${finish}`,
    stops: route.slice(1, -1).join(' · '),
    isCircular,
  }
}

export function filterTrains(trains, filters, today = new Date()) {
  const query = normalizeSearch(filters.query)

  return [...trains]
    .filter((train) => !query || normalizeSearch(train.name).includes(query))
    .filter((train) => !filters.region || train.region === filters.region)
    .filter((train) => !filters.month || upcomingDepartures(train.departures, today)
      .some(({ value }) => isInMonth(value, filters.month)))
    .sort((left, right) => {
      const leftDate = relevantDeparture(left.departures, filters.month, today)?.date ?? Infinity
      const rightDate = relevantDeparture(right.departures, filters.month, today)?.date ?? Infinity
      return leftDate - rightDate || left.name.localeCompare(right.name, 'ru')
    })
}

export function getRegions(trains) {
  return [...new Set(trains.map(({ region }) => region).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right, 'ru'))
}

export function getMonths(trains, today = new Date()) {
  return [...new Set(trains.flatMap(({ departures }) => (
    upcomingDepartures(departures, today).map(({ value }) => value.slice(0, 7))
  )))].sort()
}

export function buildCalendarMonth(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const monthIndex = Number(match[2]) - 1
  if (monthIndex < 0 || monthIndex > 11) return null

  const offset = (new Date(year, monthIndex, 1).getDay() + 6) % 7
  const days = new Date(year, monthIndex + 1, 0).getDate()
  const cells = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: days }, (_, index) => index + 1),
  ]

  while (cells.length % 7) cells.push(null)
  return { year, monthIndex, cells }
}

export function formatDate(date) {
  return dateFormatter.format(date)
}

export function formatCompactDate(date) {
  return compactDateFormatter.format(date).replace(/\.$/, '')
}

export function formatMonth(value) {
  const [yearValue, monthValue] = value.split('-')
  const date = new Date(Number(yearValue), Number(monthValue) - 1, 1)
  if (Number.isNaN(date.getTime())) return value

  const label = monthFormatter.format(date).replace(/\s*г\.$/, '')
  return label.charAt(0).toLocaleUpperCase('ru-RU') + label.slice(1)
}

export function formatPrice(value) {
  return Number.isFinite(value) ? `от ${priceFormatter.format(value)} ₽` : 'Цена уточняется'
}

export const formatDuration = (value) => Number.isFinite(value)
  ? plural(value, ['день', 'дня', 'дней'])
  : 'Продолжительность уточняется'

export const formatStops = (value) => plural(value, ['остановка', 'остановки', 'остановок'])
export const formatExcursions = (value) => plural(value, ['экскурсия', 'экскурсии', 'экскурсий'])
export const formatDepartures = (value) => plural(value, ['дата', 'даты', 'дат'])

function normalizeSearch(value) {
  return value.trim().toLocaleLowerCase('ru-RU').replaceAll('ё', 'е')
}

function relevantDeparture(values, month, today) {
  const departures = validDepartures(values).filter(({ value }) => !month || isInMonth(value, month))
  const currentDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return departures.find(({ date }) => date >= currentDay) ?? (month ? departures.at(-1) : null)
}

function plural(value, forms) {
  const mod10 = value % 10
  const mod100 = value % 100
  const form = mod10 === 1 && mod100 !== 11
    ? forms[0]
    : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
      ? forms[1]
      : forms[2]

  return `${value} ${form}`
}
