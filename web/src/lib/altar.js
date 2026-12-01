// What can go on the altar, and the forms to suggest for each item.
import { splitValues } from './data.js'

/** Item types you can own a physical piece of. */
export const OWNABLE = ['plants', 'crystals', 'metals']
export const isOwnable = (item) => OWNABLE.includes(item?.type)

// A plant's `parts used` as the form you'd keep it in.
const PART_FORMS = {
  leaves: 'dried leaves',
  'young leaves': 'dried leaves',
  flowers: 'dried flowers',
  flower: 'dried flowers',
  blossoms: 'dried flowers',
  calyx: 'dried flowers',
  petals: 'dried petals',
  buds: 'dried buds',
  root: 'root',
  roots: 'root',
  'root bark': 'root',
  berries: 'dried berries',
  fruit: 'dried fruit',
  oil: 'essential oil',
  'essential oil': 'essential oil',
  'whole plant': 'dried herb',
  'whole herb': 'dried herb',
  'all parts': 'dried herb',
  'seed pods': 'seeds',
  seedpods: 'seeds',
  gum: 'resin',
  'flower stigmas': 'threads',
}

const COMMON = {
  plants: ['dried herb', 'essential oil', 'tea', 'incense', 'resin', 'powder', 'tincture', 'fresh', 'live plant'],
  crystals: ['tumbled', 'raw', 'point', 'cluster', 'sphere', 'palm stone', 'tower', 'chips', 'jewelry'],
  metals: ['jewelry', 'coin', 'charm', 'wire', 'bell'],
}

/** Forms worth suggesting for an item: from its parts used first, then the usual ones for its type. */
export function formSuggestions(item) {
  const parts = [...splitValues(item.fields['parts used'] ?? []), ...splitValues(item.fields.medicinal?.['parts used'] ?? [])]
  const fromParts = parts.map((p) => PART_FORMS[p.toLowerCase()] ?? p.toLowerCase())
  return [...new Set([...fromParts, ...(COMMON[item.type] ?? [])])]
}
