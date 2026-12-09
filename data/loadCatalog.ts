import { load } from "js-yaml"
import type { Item, Variety } from "../types/items"
import type { Chakra, Deity, Holiday, NumberItem, Tarot, Weekday } from "../types/kinds"
import type { ActionGuide, Constituent, EnergeticsGuide, Plant } from "../types/plants"
import type { IntentionGroups, IntentionRelations } from "../types/intention"
import type { Source } from "../types/sources"
import bibliographyYaml from "./bibliography.yml?raw"
import compoundsYaml from "./compounds.yml?raw"
import herbalActionsYaml from "./herbalism-actions.yml?raw"
import herbalEnergeticsYaml from "./herbalism-energetics.yml?raw"
import intentionGroupsYaml from "./intention_groups.yml?raw"
import intentionRelationsYaml from "./intention_relations.yml?raw"

type YamlData = Record<string, any>

const correspondenceTypes = ['chakra', 'color', 'crystal', 'deity', 'direction', 'element'
 , 'imagery', 'holiday', 'metal', 'moon', 'number', 'plant'
 , 'planet', 'season', 'tarot', 'time'
 , 'weekday', 'zodiac'] as const

// ----------------------------------------  SOURCES  ---------------------------------
const kindBySource: Record<string, Item['kind']> = {
    plants: 'plant',
    animals: 'imagery',
    deities: 'deity',
    crystals: 'crystal',
    chakras: 'chakra',
    colors: 'color',
    directions: 'direction',
    elements: 'element',
    holidays: 'holiday',
    imagery: 'imagery',
    metals: 'metal',
    moon: 'moon',
    numbers: 'number',
    planets: 'planet',
    seasons: 'season',
    tarot: 'tarot',
    times: 'time',
    weekdays: 'weekday',
    zodiac: 'zodiac',
}

// ----------------------------------------  LOAD Yaml Files  ---------------------------------
const folderFiles = import.meta.glob('./*/*.yml', { query: '?raw', import: 'default', eager: true })
const listFiles = import.meta.glob('./*.yml', { query: '?raw', import: 'default', eager: true })

function sourceName(path: string) {
    return path.replace('./', '').split(/[/.]/)[0]
}

function loadItems(files: Record<string, unknown>): Item[] {
    const items: Item[] = []
    for (const [path, raw] of Object.entries(files)) {
        const kind = kindBySource[sourceName(path)]
        if (!kind) continue

        const entries = Object.entries(load(raw as string) as YamlData)
        for (const [name, data] of entries) {
            items.push(normalizeBase(kind, String(name), data ?? {}))
        }
    }
    return items
}

// ----------------------------------------  LOOKUP TABLES  ---------------------------------

export const bibliography = load(bibliographyYaml) as Record<string, Source>

export const compounds = load(compoundsYaml) as Record<string, Constituent>

export const herbalActions = (load(herbalActionsYaml) as { western: ActionGuide }).western

export const herbalEnergetics = (load(herbalEnergeticsYaml) as { western: EnergeticsGuide }).western

export const intentionGroups = load(intentionGroupsYaml) as IntentionGroups

export const intentionRelations = load(intentionRelationsYaml) as IntentionRelations

// ----------------------------------------  NORMALIZATION FUNCTIONS  ---------------------------------
function normalizeBase(kind: Item['kind'], name: string, data: YamlData): Item {
    return {
        id: buildCorrespondenceId(kind, name),
        kind,
        name,
        type: data.type,
        description: data.description ?? '',
        ...normalizeEntry(data),
        citations: data.citation ?? [],
        also_known_as: listOrUndefined(data['also known as']),
        varieties: normalizeVarieties(data.varieties ?? data.shades ?? data.months),
        ...kindFields(kind, data),
    }
}

function normalizeEntry(data: YamlData): Omit<Variety, 'name'> {
    return {
        core_intentions: data['core properties'] ?? data.properties ?? [],
        intentions: data.properties ?? [],
        correspondences: mergeCorrespondences(
            buildCorrespondences(data),
            buildCorrespondences(data.correspondences ?? {}),
        ),
        notes: listOrUndefined(data.notes),
    }
}

function normalizeVarieties(varieties: YamlData | undefined): Variety[] | undefined {
    if (!varieties) return undefined
    return Object.entries(varieties).map(([name, data]) => ({
        name,
        ...normalizeEntry(data ?? {}),
    }))
}

// ----------------------------------------  KIND FIELDS  ---------------------------------
type KindFields =
    | Omit<Plant, keyof Item>
    | Omit<Deity, keyof Item>
    | Omit<Chakra, keyof Item>
    | Omit<Holiday, keyof Item>
    | Omit<NumberItem, keyof Item>
    | Omit<Tarot, keyof Item>
    | Omit<Weekday, keyof Item>
    | Record<string, never>

function kindFields(kind: Item['kind'], data: YamlData): KindFields {
    switch (kind) {
        case 'plant':
            return plantFields(data)
        case 'deity':
            return { culture: data.culture }
        case 'chakra':
            return {
                location: data.location,
                meaning: listOrUndefined(data.meaning),
                signs_of_blockage: listOrUndefined(data['signs of blockage']),
            }
        case 'holiday':
            return { date: data.date }
        case 'number':
            return {
                tarot_sequence: data['tarot sequence'],
                tarot_meaning: data['tarot meaning'],
            }
        case 'tarot':
            return { arcana: data.arcana }
        case 'weekday':
            return {
                ruling_planet: data['ruling planet'],
                norse_deity: data['norse diety'],
            }
        default:
            return {}
    }
}

function plantFields(data: YamlData): Omit<Plant, keyof Item> {
    const medicinal = data.medicinal
    return {
        botanical_name: data['botanical name'],
        parts_used: listOrUndefined(stringToList(data['parts used'])),
        toxicity: data.toxicity ?? undefined,
        medicinal_properties: medicinal && {
            restriction: medicinal.restriction,
            partsUsed: listOrUndefined(stringToList(medicinal['parts used'])),
            constituents: medicinal['key constituents'],
            actions: medicinal['herbal actions']?.western,
            energetics: medicinal.energetics?.western,
            uses: medicinal.uses,
            preparation: medicinal.preparations,
            dosage: medicinal.dosage,
            safety: medicinal.safety,
            interactions: medicinal.interactions,
            contraindications: medicinal.contraindications,
        },
    }
}

// ----------------------------------------  HELPERS  ---------------------------------
function listOrUndefined(value: unknown): string[] | undefined {
    return Array.isArray(value) && value.length > 0 ? value.map(String) : undefined
}

function stringToList(value: string | number | (string | number)[] | undefined): string[] {
    if (value === undefined || value === null) return []

    if (Array.isArray(value)) {
        return value.map(String)
    }

    return String(value).split(',').map((part) => part.trim()).filter(Boolean)
}

function buildCorrespondenceId(itemType: string, itemName: string) {
    itemName = itemName.trim()
    itemName = itemName.replace(/ /g, '_')
    return `${itemType}:${itemName}`
}

function buildCorrespondences(item: YamlData) {
    const correspondences: Item['correspondences'] = {}
    for (const correspondenceType of correspondenceTypes) {
        const value = item[correspondenceType]
        const items = stringToList(value)
        if (items.length > 0) {
            correspondences[correspondenceType] = items.map((i) => buildCorrespondenceId(correspondenceType, i))
        }
    }
    return correspondences
}

function mergeCorrespondences(a: Item['correspondences'], b: Item['correspondences']) {
    const merged: Item['correspondences'] = { ...a }
    for (const [kind, ids] of Object.entries(b) as [keyof Item['correspondences'], string[]][]) {
        merged[kind] = [...new Set([...(merged[kind] ?? []), ...ids])]
    }
    return merged
}

export const catalog: Item[] = [
    ...loadItems(folderFiles),
    ...loadItems(listFiles),
]
