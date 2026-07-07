const fs = require('fs')
const Papa = require('papaparse')
const dayjs = require('dayjs')
const customParseFormat = require('dayjs/plugin/customParseFormat')
dayjs.extend(customParseFormat)

// Supported date formats for auto-detection (including time variations)
const DATE_FORMATS = [
  'YYYY-MM-DD HH:mm:ss',
  'YYYY-MM-DD HH:mm',
  'YYYY-MM-DDTHH:mm:ss',
  'YYYY-MM-DDTHH:mm',
  'YYYY-M-D HH:mm:ss',
  'YYYY-M-D HH:mm',
  'DD-MM-YYYY HH:mm:ss',
  'DD-MM-YYYY HH:mm',
  'MM-DD-YYYY HH:mm:ss',
  'MM-DD-YYYY HH:mm',
  'DD/MM/YYYY HH:mm:ss',
  'DD/MM/YYYY HH:mm',
  'MM/DD/YYYY HH:mm:ss',
  'MM/DD/YYYY HH:mm',
  'DD-MM-YYYY',
  'MM-DD-YYYY',
  'YYYY-MM-DD',
  'DD/MM/YYYY',
  'MM/DD/YYYY',
  'YYYY/MM/DD',
  'DD.MM.YYYY',
  'MM.DD.YYYY',
  'D-M-YYYY',
  'M-D-YYYY',
]

/**
 * Parse a CSV file and return structured data.
 * @param {string} csvPath - Absolute path to the CSV file
 * @param {object} options - { columnMapping, dateFormat }
 * @returns {object} { rows, headers, errors, totalRows, validRows }
 */
function parseCSV(csvPath, options = {}) {
  if (!fs.existsSync(csvPath)) {
    return { error: 'FILE_NOT_FOUND', rows: [], headers: [], totalRows: 0, validRows: 0 }
  }

  const content = fs.readFileSync(csvPath, 'utf8')

  const result = Papa.parse(content, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
    transform: (v) => v.trim(),
  })

  const headers = result.meta.fields || []
  const { columnMapping = {}, dateFormat = 'auto' } = options

  const rows = []
  const errors = []

  for (let i = 0; i < result.data.length; i++) {
    const raw = result.data[i]

    // Skip rows where all values are empty
    if (Object.values(raw).every((v) => !v)) continue

    // Map columns if mapping provided
    let taskName, deadline, priority, owner

    if (columnMapping.taskName) {
      taskName = raw[columnMapping.taskName]
    }
    if (columnMapping.deadline) {
      deadline = raw[columnMapping.deadline]
    }
    if (columnMapping.priority) {
      priority = raw[columnMapping.priority]
    }
    if (columnMapping.owner) {
      owner = raw[columnMapping.owner]
    }

    // Parse deadline
    let deadlineDate = null
    if (deadline) {
      deadlineDate = parseDateValue(deadline, dateFormat)
      if (!deadlineDate) {
        errors.push({ row: i + 2, field: 'deadline', value: deadline, reason: 'Unparseable date' })
        continue // Skip malformed rows
      }
    }

    rows.push({
      _id:       `row_${i}`,
      _raw:      raw,
      taskName:  taskName || raw[headers[0]] || `Task ${i + 1}`,
      deadline:  deadline || null,
      deadlineDate: deadlineDate ? deadlineDate.toISOString() : null,
      priority:  priority || null,
      owner:     owner || null,
      // Include all original columns for display
      ...raw,
    })
  }

  return {
    rows,
    headers,
    errors,
    totalRows:  result.data.length,
    validRows:  rows.length,
  }
}

/**
 * Get just the first N rows and headers for preview (fast).
 */
function previewCSV(csvPath, maxRows = 10) {
  if (!fs.existsSync(csvPath)) {
    return { error: 'FILE_NOT_FOUND', rows: [], headers: [] }
  }

  const content = fs.readFileSync(csvPath, 'utf8')

  const result = Papa.parse(content, {
    header: true,
    skipEmptyLines: true,
    preview: maxRows + 1,
    transformHeader: (h) => h.trim(),
    transform: (v) => v.trim(),
  })

  return {
    headers: result.meta.fields || [],
    rows: result.data.slice(0, maxRows),
    totalEstimate: null,
  }
}

/**
 * Detect column headers from a CSV file.
 */
function detectColumns(csvPath) {
  if (!fs.existsSync(csvPath)) {
    return { error: 'FILE_NOT_FOUND', headers: [] }
  }

  const content = fs.readFileSync(csvPath, 'utf8')
  const result = Papa.parse(content, {
    header: true,
    preview: 1,
    transformHeader: (h) => h.trim(),
  })

  const headers = result.meta.fields || []

  // Try to auto-suggest mappings based on column name heuristics
  const suggestions = {}
  for (const h of headers) {
    const lower = h.toLowerCase()
    if (!suggestions.taskName && /task|name|title|subject|item|event|project/i.test(lower)) {
      suggestions.taskName = h
    }
    if (!suggestions.deadline && /deadline|due|date|end|finish|expir|target/i.test(lower)) {
      suggestions.deadline = h
    }
    if (!suggestions.priority && /priority|prio|urgency|level/i.test(lower)) {
      suggestions.priority = h
    }
    if (!suggestions.owner && /owner|assign|user|person|responsible|contact/i.test(lower)) {
      suggestions.owner = h
    }
  }

  return { headers, suggestions }
}

/**
 * Detect date format by sampling values.
 */
function detectDateFormat(sampleValues) {
  const samples = Array.isArray(sampleValues) ? sampleValues : [sampleValues]
  const validSamples = samples.filter(Boolean).slice(0, 10)

  for (const format of DATE_FORMATS) {
    const allMatch = validSamples.every((v) => dayjs(v, format, true).isValid())
    if (allMatch && validSamples.length > 0) {
      return format
    }
  }
  return 'auto'
}

/**
 * Parse a date value using specified or auto-detected format.
 */
function parseDateValue(value, format = 'auto') {
  if (!value) return null

  if (format === 'auto') {
    for (const fmt of DATE_FORMATS) {
      const d = dayjs(value, fmt, true)
      if (d.isValid()) return d
    }
    // Fallback: let dayjs try natively
    const d = dayjs(value)
    return d.isValid() ? d : null
  }

  const d = dayjs(value, format, true)
  return d.isValid() ? d : null
}

module.exports = { parseCSV, previewCSV, detectColumns, detectDateFormat, parseDateValue }
