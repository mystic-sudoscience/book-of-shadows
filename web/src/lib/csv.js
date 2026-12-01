// The altar as CSV: one row per item, columns type, name, forms, note.
// Forms are joined with "; " so the file stays easy to read and edit by hand.

export const ALTAR_COLUMNS = ['type', 'name', 'forms', 'note']

const quote = (v) => (/[",\r\n]/.test(v) ? '"' + v.replaceAll('"', '""') + '"' : v)

/** { 'plants:hibiscus': { forms, note } } -> CSV text, sorted by type then name. */
export function altarToCsv(entries) {
  const rows = Object.entries(entries)
    .map(([id, e]) => {
      const i = id.indexOf(':')
      return [id.slice(0, i), id.slice(i + 1), e.forms.join('; '), e.note]
    })
    .sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]))
  return [ALTAR_COLUMNS, ...rows].map((r) => r.map(quote).join(',')).join('\n') + '\n'
}

/** Split CSV text into rows of fields (handles quotes, escaped quotes and newlines in quotes). */
export function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') (field += '"'), i++
      else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === ',') row.push(field), (field = '')
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field), rows.push(row), (row = []), (field = '')
    } else field += c
  }
  if (field || row.length) row.push(field), rows.push(row)
  return rows.filter((r) => r.some((f) => f.trim()))
}

/** CSV text -> { id: { forms, note } }. Columns are found by their header names. */
export function csvToAltar(text) {
  const [header, ...rows] = parseCsv(text.replace(/^﻿/, ''))
  const col = Object.fromEntries((header ?? []).map((h, i) => [h.trim().toLowerCase(), i]))
  if (col.type === undefined || col.name === undefined) throw new Error('The CSV needs type and name columns')
  const out = {}
  for (const r of rows) {
    const type = r[col.type]?.trim().toLowerCase()
    const name = r[col.name]?.trim().toLowerCase()
    if (!type || !name) continue
    const forms = (r[col.forms] ?? '').split(';').map((f) => f.trim().toLowerCase()).filter(Boolean)
    out[`${type}:${name}`] = { forms: [...new Set(forms)], note: (r[col.note] ?? '').trim() }
  }
  return out
}
