const dayjs = require('dayjs')
const customParseFormat = require('dayjs/plugin/customParseFormat')
dayjs.extend(customParseFormat)

function formatDate(iso, format = 'DD MMM YYYY') {
  if (!iso) return '—'
  return dayjs(iso).format(format)
}

function isExpired(deadlineIso) {
  return dayjs(deadlineIso).isBefore(dayjs())
}

module.exports = { formatDate, isExpired }
