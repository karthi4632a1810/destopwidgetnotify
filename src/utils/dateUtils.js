import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(relativeTime)
dayjs.extend(customParseFormat)

export { dayjs }

export function formatDate(iso, format = 'DD MMM YYYY') {
  if (!iso) return '—'
  return dayjs(iso).format(format)
}

export function formatDateTime(iso) {
  if (!iso) return '—'
  return dayjs(iso).format('DD MMM YYYY, HH:mm')
}

export function fromNow(iso) {
  if (!iso) return '—'
  return dayjs(iso).fromNow()
}

export function isExpired(deadlineIso) {
  return dayjs(deadlineIso).isBefore(dayjs())
}
