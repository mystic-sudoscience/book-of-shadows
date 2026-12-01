// App state that persists in localStorage, and the spell itself.
import { load, save } from './storage.js'
import { itemsById, byIntention } from './data.js'
import { altarToCsv, csvToAltar } from './csv.js'

/** A $state value saved under `key` whenever it changes. `clean` filters what was stored. */
export function persisted(key, fallback, clean = (v) => v) {
  let value = $state(clean(load(key, fallback)))
  return {
    get value() {
      return value
    },
    set value(next) {
      value = next
      save(key, next)
    },
  }
}

const without = (list, x) => list.filter((y) => y !== x)
const withAdded = (list, x) => (list.includes(x) ? list : [...list, x])

/** The spell: a name, its intentions, and its component item ids. */
class Spell {
  #ids = persisted('spellweb.spell', [], (ids) => ids.filter((id) => itemsById.has(id)))
  #intentions = persisted('spellweb.spellIntentions', [], (list) => list.filter((i) => byIntention.has(i)))
  #name = persisted('spellweb.spellName', '')

  get ids() {
    return this.#ids.value
  }
  get items() {
    return this.#ids.value.map((id) => itemsById.get(id))
  }
  get intentions() {
    return this.#intentions.value
  }
  get name() {
    return this.#name.value
  }
  set name(v) {
    this.#name.value = v
  }

  has = (id) => this.#ids.value.includes(id)
  add = (id) => (this.#ids.value = withAdded(this.#ids.value, id))
  remove = (id) => (this.#ids.value = without(this.#ids.value, id))
  toggle = (id) => (this.has(id) ? this.remove(id) : this.add(id))
  clear = () => (this.#ids.value = [])
  addIntention = (name) => (this.#intentions.value = withAdded(this.#intentions.value, name))
  removeIntention = (name) => (this.#intentions.value = without(this.#intentions.value, name))
}

export const spell = new Spell()

/**
 * Your altar: the items you own, the forms you have each in, and a note.
 * Stored as { [item id]: { forms: string[], note: string } }. Ids no longer in the
 * data are kept (an item may only have been renamed) and listed as `missing`.
 *
 * Saved to data/altar.csv through the dev server (see vite.config.js), which is the
 * source of truth when it's there; browser storage is kept as a cache and is all
 * there is when the app runs without that server.
 */
const cleanAltar = (stored) =>
  Object.fromEntries(
    Object.entries(stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {}).map(([id, e]) => [
      id,
      { forms: Array.isArray(e?.forms) ? e.forms.filter((f) => typeof f === 'string') : [], note: typeof e?.note === 'string' ? e.note : '' },
    ]),
  )

const ALTAR_API = '/api/altar'

class Altar {
  #entries = persisted('spellweb.altar', {}, cleanAltar)
  /** Only show what you own in webs and spell ideas. */
  #ownedOnly = persisted('spellweb.ownedOnly', false)
  /** Where the altar is saved: 'loading', 'file', 'browser' (no file server), or 'error'. */
  saving = $state({ status: 'loading', file: null, error: null })
  #writeTimer = null

  constructor() {
    if (typeof fetch === 'function') this.#loadFile()
  }

  async #loadFile() {
    try {
      const res = await fetch(ALTAR_API, { cache: 'no-store' })
      const file = res.headers.get('X-Altar-File')
      if (!res.ok || !file) return (this.saving = { status: 'browser', file: null, error: null })
      if (res.headers.get('X-Altar-Exists') === '1') this.#entries.value = csvToAltar(await res.text())
      this.saving = { status: 'file', file, error: null }
      // First run: put whatever this browser already had into the new file.
      if (res.headers.get('X-Altar-Exists') !== '1' && Object.keys(this.#entries.value).length) this.#writeFile()
    } catch (e) {
      this.saving = { status: 'browser', file: null, error: null }
    }
  }

  async #writeFile() {
    if (this.saving.status !== 'file' && this.saving.status !== 'error') return
    try {
      const res = await fetch(ALTAR_API, { method: 'PUT', headers: { 'Content-Type': 'text/csv' }, body: altarToCsv(this.#entries.value) })
      if (!res.ok) throw new Error(await res.text())
      this.saving = { ...this.saving, status: 'file', error: null }
    } catch (e) {
      this.saving = { ...this.saving, status: 'error', error: String(e.message ?? e) }
    }
  }

  /** Every change goes through here: save to the browser now, and to the file shortly after. */
  #commit(next) {
    this.#entries.value = next
    clearTimeout(this.#writeTimer)
    this.#writeTimer = setTimeout(() => this.#writeFile(), 300)
  }

  get entries() {
    return this.#entries.value
  }
  get ids() {
    return Object.keys(this.#entries.value).filter((id) => itemsById.has(id))
  }
  get items() {
    return this.ids.map((id) => itemsById.get(id))
  }
  get missing() {
    return Object.keys(this.#entries.value).filter((id) => !itemsById.has(id))
  }
  get ownedOnly() {
    return this.#ownedOnly.value
  }
  set ownedOnly(v) {
    this.#ownedOnly.value = v
  }
  /** Every form in use, most used first. */
  get forms() {
    const tally = new Map()
    for (const id of this.ids) for (const f of this.#entries.value[id].forms) tally.set(f, (tally.get(f) ?? 0) + 1)
    return [...tally].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([f]) => f)
  }
  /** The altar as CSV text (what data/altar.csv holds). */
  toCsv = () => altarToCsv(this.#entries.value)

  has = (id) => id in this.#entries.value
  get = (id) => this.#entries.value[id] ?? null
  #set(id, entry) {
    this.#commit({ ...this.#entries.value, [id]: entry })
  }
  add = (id, forms = []) => !this.has(id) && this.#set(id, { forms, note: '' })
  remove = (id) => {
    const { [id]: _, ...rest } = this.#entries.value
    this.#commit(rest)
  }
  toggle = (id) => (this.has(id) ? this.remove(id) : this.add(id))
  addForm = (id, form) => {
    const f = form.trim().toLowerCase()
    const e = this.get(id) ?? { forms: [], note: '' }
    if (f && !e.forms.includes(f)) this.#set(id, { ...e, forms: [...e.forms, f] })
  }
  removeForm = (id, form) => {
    const e = this.get(id)
    if (e) this.#set(id, { ...e, forms: without(e.forms, form) })
  }
  setNote = (id, note) => {
    const e = this.get(id)
    if (e) this.#set(id, { ...e, note: note.trim() })
  }
  /** Replace the altar with a CSV (or an older JSON export); returns how many items it holds. */
  import = (text) => {
    let data
    if (text.trimStart().startsWith('{')) {
      const json = JSON.parse(text)
      data = cleanAltar(json.altar ?? json)
    } else data = csvToAltar(text)
    this.#commit(data)
    return Object.keys(data).length
  }
}

export const altar = new Altar()
