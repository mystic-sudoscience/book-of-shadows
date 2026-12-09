# Book of Shadows

A community-maintained collection of correspondences (plants, crystals, colors, metals, moon phases, elements, planetary days, times of day, directions, numbers, holidays, planets, seasons, zodiac signs, tarot, and chakras) stored as plain YAML so it is easy to read, edit, and reuse. Contributions from practitioners of any path are welcome.

## Contents

| File                                          | Description                                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [data/plants/](data/plants/)                   | Herbs and plants with their correspondences, safety notes, and uses (one file per plant)                     |
| [data/animals/](data/animals/)                 | Animals, birds, marine life, reptiles, insects, and mythical creatures, with varieties (one file per animal) |
| [data/crystals.yml](data/crystals.yml)         | Crystals, gemstones, and minerals, with varieties and their properties                                       |
| [data/directions.yml](data/directions.yml)     | The eight compass directions and their properties                                                            |
| [data/elements.yml](data/elements.yml)         | Earth, air, fire, and water and what they govern                                                             |
| [data/holidays.yml](data/holidays.yml)         | Holidays and festivals and their properties                                                                  |
| [data/metals.yml](data/metals.yml)             | Metals and their properties                                                                                  |
| [data/moon.yml](data/moon.yml)                 | Moon phases, each month's full moon, and the moon by month                                                   |
| [data/numbers.yml](data/numbers.yml)           | The numbers 1 through 13 and their properties                                                                |
| [data/planets.yml](data/planets.yml)           | The sun, moon, and planets and their properties                                                              |
| [data/seasons.yml](data/seasons.yml)           | The four seasons and their properties                                                                        |
| [data/weekdays.yml](data/weekdays.yml)         | Days of the week, ruling planets, Norse deities, and properties                                              |
| [data/imagery.yml](data/imagery.yml)           | Imagery: geometric forms, platonic solids, animal parts, forces of nature, human forms, and tools            |
| [data/tarot.yml](data/tarot.yml)               | Major arcana cards and the four minor arcana suits, with their properties                                    |
| [data/times.yml](data/times.yml)               | Times of day (dawn, noon, dusk, midnight) and their properties                                               |
| [data/zodiac.yml](data/zodiac.yml)             | The twelve zodiac signs and their properties                                                                 |
| [data/chakras.yml](data/chakras.yml)           | The seven chakras: color, location, meaning, and signs of blockage                                           |
| [data/colors.yml](data/colors.yml)             | Colors and their shades (dark blue, royal blue, ...) with their properties                                   |
| [data/compounds.yml](data/compounds.yml)       | Safety of plant constituents for people and animals, used for plant `toxicity` notes                      |
| [data/herbalism-actions.yml](data/herbalism-actions.yml) | Western, Ayurvedic, and Chinese herbal actions, used for plant `herbal actions` |
| [data/herbalism-energetics.yml](data/herbalism-energetics.yml) | Western, Ayurvedic, and Chinese energetics, used for plant `energetics` |
| [data/bibliography.yml](data/bibliography.yml) | Every source, keyed by a short id that entries reference in `citation`                                     |
| [load_db.py](scripts/load_db.py)               | Loads the data into PostgreSQL, with links between entries resolved                                          |
| [export_json.py](scripts/export_json.py)       | Exports the data, with links resolved, as one JSON file                                                      |
| [data_files.py](scripts/data_files.py)         | Shared helper that reads single-file and one-file-per-entry collections                                      |

## How to contribute

1. Fork the repository and create a branch (`username/[update]`, etc.).
2. Edit the relevant YAML file, following the formatting rules and templates below.
3. Check your changes pass the linter (see [Validating your changes](#validating-your-changes)).
4. Add every source you used to [data/bibliography.yml](data/bibliography.yml) and reference its id in the entry's `citation` list (see [Citations](#citations)).
5. Open a pull request describing what you added or changed and which sources support it.

You can add new entries, fill in missing fields on existing entries, fix errors, or add safety notes.

## Formatting rules

- Two-space indentation. No tabs, no trailing spaces, and a newline at the end of the file (enforced by yamllint).
- Entry names and values are lowercase (`solar plexus`, not `Solar Plexus`).
- Keep entries in alphabetical order within each file. Plants are one file per plant in `data/plants/`, so order is handled by the filenames.
- Multi-value fields are YAML lists (one `- item` per line). The exception is `parts used`, which is a comma-separated string.
- Omit fields you are unsure about rather than guessing. Partial entries are fine.
- Keep properties short (a word or short phrase).
- Do not use parentheses in properties. Write plain phrases instead (`inner calm`, not `calm (inner)`; `release attachments`, not `attachments (release)`).
- Quote values that contain special YAML characters such as `:` or `#`.

## Entry templates

### Plants (`data/plants/`)

Each plant gets its own file in `data/plants/`. The file holds a single entry whose key is the plant's name, and the filename is that name lowercased, with apostrophes and periods removed and every other run of non-letters replaced by a hyphen: `adder's tongue` goes in `adders-tongue.yml`, `st. john's wort` in `st-johns-wort.yml`, and `bergamot, orange` in `bergamot-orange.yml`. `python scripts/validate_intentions.py` reports any file that is misnamed or holds more than one entry.

`data/plants/aconite.yml`:

```yaml
aconite:
  botanical name: Aconitum napellus
  type: herb & garden
  parts used: leaves, flowers
  planet: saturn
  element: water
  moon phase: waning
  zodiac sign: scorpio
  chakra: root
  properties:
    - consecrate/bless
    - protection
  toxicity:
    humans: true
    dogs: true
    cats: true
    horses: true
    notes:
      - always wear gloves when handling
  holidays:
    - samhain
  citation:
    - morgana-green-witch
```

`type` is one of `tree`, `herb & garden`, or `misc` (the categories used in
*Llewellyn's Complete Book of Correspondences*), or `grain` for individual grains (barley, corn, oats, rice, rye, wheat).
Kynes groups grains under one entry; here each grain has its own file so the spell builder can suggest the specific one. Leave it out if unsure.

`botanical name` comes first. It is the scientific name, capitalized as botanists write it (the one exception to the lowercase rule). Start from the name in Cunningham's *Encyclopedia of Magical Herbs* (`cunningham-herbs`). Check other headings too: bee balm is under "Bergamot, Wild" and morning glory under "Morning Glory". Otherwise start from Herbal Reality's name (`herbalreality-herbs`). Then look the name up in the GBIF Backbone Taxonomy: if GBIF lists it as an outdated synonym, use the current accepted name instead (Cunningham's `Rosmarinus officinalis` becomes `Salvia rosmarinus`) and add `gbif-backbone` to the citations. Separate several species with commas (`Matricaria chamomilla, Chamaemelum nobile`), and write `Genus spp.` when a source names only the genus. For broad groups, write the group with `spp.` (`Polypodiopsida spp.` for fern). Leave it out if no species can be pinned down.

Only `botanical name`, `parts used`, `planet`, `element`, `properties`, and `citation` are typically present. `moon phase`, `zodiac sign`, `chakra`, `toxicity`, `notes`, and `holidays` are optional.

Safety is important. Record it in `toxicity`:

- `humans`, `dogs`, `cats`, `horses`, `livestock`, and `birds` are booleans: `true` if the plant is toxic to that group, `false` if it is nontoxic. Omit a key if your source does not say. `livestock` covers cattle, sheep, goats, and pigs; `birds` covers pet birds and poultry.
- `notes` elaborates on details such as whether small amounts can be consumed, whether gloves should be worn, skin irritation, or pregnancy cautions.

Use the plant's regular `notes` for anything that is not about safety.

Medicinal (herbalism) information goes under `medicinal`, just before `citation`, so it stays separate from the magical `parts used` and `properties`:

```yaml
  medicinal:
    botanical name: Matricaria chamomilla
    parts used: aerial parts, flowers, leaves
    key constituents:
      - volatile oil with linalool, camphor, sabinene, and azulene
      - flavonoids
    herbal actions:
      western:
        - antispasmodic
        - astringent
    uses:
      - cuts and scrapes
      - colds and flu
    preparations:
      - infusion
      - poultice
    dosage:
      - tincture 1:5 in 45%, 2-4 ml 3 times a day
    safety:
      - avoid in pregnancy
    interactions:
      - may add to sedatives
    contraindications:
      - allergy to the daisy family
```

Fields go in this order: `botanical name`, `restriction`, `parts used`, `key constituents`, `herbal actions`, `energetics`, `uses`, `preparations`, `dosage`, `safety`, `interactions`, `contraindications`.

- `botanical name` appears here only when the medicinal data covers a narrower set of species than the top-level `botanical name`: for example, chamomile is `Matricaria chamomilla, Chamaemelum nobile` at the top, but its medicinal data is for `Matricaria chamomilla`.
- `restriction` says how the medicinal information may be used. It is required when the plant is toxic to humans (`toxicity: humans: true`) but lists medicinal `uses`, so the two never contradict each other:
  - `practitioner only`: safe only when a trained practitioner controls the dose (aconite, belladonna, lily of the valley)
  - `external only`: never taken internally (comfrey)
  - `historical`: no longer used as an herbal remedy, or only as a purified drug (foxglove)
  - `with caution`: safe at normal doses, toxic in large amounts (sweet woodruff, juniper)
- `parts used` is a comma-separated string, like the top-level one, but lists the parts used medicinally.
- `key constituents` and `uses` are lists of short, lowercase phrases. They are checked against the vocabularies in [apothecary_validation.py](scripts/apothecary_validation.py), not `intentions.py`.
- `preparations` lists the forms the plant is prepared in (`infusion`, `tincture`, `poultice`, ...).
- `dosage`, `safety`, `interactions`, and `contraindications` are lists of short, lowercase notes, paraphrased from the source rather than copied. Write `none known` where the source says so. Keep the plant's general toxicity in `toxicity` as well.
- Leave out any field the source does not cover.

`herbal actions` and `energetics` are split by tradition (`western`, `ayurvedic`, `chinese`), and every value must be a key in [data/herbalism-actions.yml](data/herbalism-actions.yml) or [data/herbalism-energetics.yml](data/herbalism-energetics.yml), which define each term. Leave out a tradition or group the source does not cover:

```yaml
    herbal actions:
      western:
        - astringent
        - diuretic
      chinese:
        - invigorate the blood
    energetics:
      western:
        temperature:
          - neutral
        moisture:
          - moist
        tone:
          - toning
        taste:
          - sour
          - sweet
      chinese:
        temperature:
          - warm
        taste:
          - sour
        channel:
          - liver
```

- Western energetics groups are `temperature`, `moisture`, `tone`, and `taste`; Chinese are `temperature`, `taste`, and `channel`; Ayurvedic are `potency`, `taste`, `quality`, `dosha`, `tissue`, and `channel`.
- Every group is a list, since some herbs have more than one value (yarrow is both warm and cool).
- Plants that Herbal Reality does not cover have no tradition split: their `herbal actions` is a plain list of terms from `ACTIONS` in [apothecary_validation.py](scripts/apothecary_validation.py). (This field replaced the old `key actions`.)
- `python scripts/validate_intentions.py` reports any value that is not in the vocabulary files.
- The terms and their tags come from [Herbal Reality](https://www.herbalreality.com/herbs/) (`herbalreality-herbs`). The descriptions in the vocabulary files are paraphrased, not copied.

Every item in `properties` must be an intention listed in [intentions.py](scripts/intentions.py). If the intention you need is missing, add it there (lowercase, no parentheses, alphabetical order) before using it on a plant. `python scripts/validate_intentions.py` reports any property that is not in the list.

#### Core properties

`properties` is the full list from every source. For entries whose list is long or broad, an optional `core properties` list (placed right after `properties`) picks out the item's central meanings. Every core property must also be in `properties`; the validator checks this. Any entry in any collection can have one, including crystal varieties.

```yaml
turquoise:
  properties:
    - astral realm
    - attraction
    # ...the full list
  core properties:
    - balance
    - friendship
    - healing
    - protection
    # ...up to about 12
```

An app can offer both views: a full one that uses `properties`, and a focused one that uses `core properties` where an entry has them and the full list everywhere else. Varieties inherit their parent's core properties, the same way they inherit its properties.

### Crystals (`crystals.yml`)

```yaml
agate:
  properties:
    - avoid enmity
    - grounding
  varieties:
    black:
      properties:
        - peace
    snakeskin:
      properties:
        - animal magic
  citation:
    - kynes-correspondences
```

Colors and types of a stone go under its `varieties` (`agate` > `varieties` > `snakeskin`), each with its own `properties`, rather than in parentheses. Stones commonly known by their own name, such as `moss agate`, `blue lace agate`, or `rose quartz`, are their own entries. A qualifier belongs in the property itself (`avoid enmity`, not `agate (avoid)` with `enmity`).

Every property must be in [intentions.py](scripts/intentions.py).

### Elements (`elements.yml`)

```yaml
element:
  properties:
    - purpose
  citation:
    - cunningham-herbs
```

`citation` is a list of ids from `data/bibliography.yml`.

### Weekdays (`weekdays.yml`)

```yaml
sunday:
  ruling planet: sun
  norse diety: sol
  properties:
    - healing
    - protection
  citation:
    - cunningham-herbs
    - kynes-correspondences
```

`citation` is a list of ids from `data/bibliography.yml`. Every property must be in [intentions.py](scripts/intentions.py). Days stay in week order, Sunday to Saturday.

Note that the existing key is spelled `norse diety`. Keep it as is until it is renamed across the whole file in a dedicated change.

### Colors (`colors.yml`)

```yaml
blue:
  properties:
    - communication
    - truth
  shades:
    dark:
      properties:
        - guidance
    royal:
      properties:
        - loyalty
  citation:
    - kynes-correspondences
```

Shades of a color go under that color's `shades`, not as separate entries (`blue` > `shades` > `royal`, not `royal blue`). Each shade has its own `properties`. A property listed on the color applies to the color in general, so do not repeat it on every shade. Distinctly named colors such as `crimson`, `lavender`, or `turquoise` are their own entries.

Like plant properties, every color and shade property must be in [intentions.py](scripts/intentions.py).

### Metals (`metals.yml`)

```yaml
iron:
  properties:
    - defense from psychic attack
    - grounding
  citation:
    - kynes-correspondences
```

Every property must be in [intentions.py](scripts/intentions.py).

### Moon (`moon.yml`)

```yaml
full:
  type: phase
  properties:
    - abundance
    - manifestation
  months:
    april:
      properties:
        - growth
  citation:
    - kynes-correspondences
april:
  type: month
  properties:
    - beginnings
    - fertility
  citation:
    - kynes-correspondences
```

`type` is `phase` (`new`, `waxing`, `full`, `waning`, or a seasonal variant such as `waxing summer`; the dark moon is `new`, so use `new` rather than `dark` here and in a plant's `moon phase`) or `month` (the moon in that month generally, or a range such as `april through october`). The full moon of a particular month goes under `full` > `months`, not in the month entry. Phases are in cycle order and months in calendar order. Every property must be in [intentions.py](scripts/intentions.py).

### Imagery (`imagery.yml`)

```yaml
wand:
  type: tool
  element: fire
  properties:
    - action
    - personal power
  correspondences:
    tarot:
      - wands
  citation:
    - johnson-mystical-stitches
```

 Entries are alphabetical, and every property must be in [intentions.py](scripts/intentions.py).

### Directions, numbers, holidays, planets, and seasons (`directions.yml`, `numbers.yml`, `holidays.yml`, `planets.yml`, `seasons.yml`)

```yaml
north:
  properties:
    - abundance
    - grounding
  citation:
    - kynes-correspondences
```

A number can also have `tarot sequence` (the stage it marks in the minor arcana: `initiation`, `maintenance`, `completion`, or `transition`), a short `tarot meaning`, and `correspondences` naming tarot cards it is tied to (`correspondences:` > `tarot:` > `- high priestess`).

Directions are in compass order starting from north, numbers in numeric order, planets in order from the sun (sun, moon, mercury, venus, earth, mars, and so on out to pluto), and seasons from spring to winter. Holidays are alphabetical. A plant's `holidays` and `planet` should use the names in `holidays.yml` and `planets.yml`, in lowercase. Every property must be in [intentions.py](scripts/intentions.py).

### Tarot (`tarot.yml`)

```yaml
hermit:
  arcana: major
  properties:
    - introspection
    - unutilized knowledge
  citation:
    - kynes-correspondences
```

`arcana` is `major` for a card or `minor` for a suit (`cups`, `pentacles`, `swords`, `wands`). Card names leave out "the" (`tower`, not `the tower`). Every property must be in [intentions.py](scripts/intentions.py).

### Times of day (`times.yml`)

```yaml
dawn:
  properties:
    - beginnings
    - hope
  citation:
    - kynes-correspondences
```

Times stay in the order of the day: dawn, noon, dusk, midnight. Every property must be in [intentions.py](scripts/intentions.py).

### Zodiac signs (`zodiac.yml`)

```yaml
aries:
  properties:
    - courage
    - virility
  citation:
    - kynes-correspondences
```

Every property must be in [intentions.py](scripts/intentions.py).

### Chakras (`chakras.yml`)

```yaml
root:
  color: red
  location: base of the spine
  meaning:
    - grounding
  signs of blockage:
    - arthritis
  properties:
    - grounding
    - security
  citation:
    - healthline-chakras
    - kynes-correspondences
```

`meaning` and `signs of blockage` are free text. Every item in `properties` must be in [intentions.py](scripts/intentions.py). Chakras keep their body order (root to crown) rather than alphabetical order, and plants refer to them by these names (`third eye`, not `third-eye` or `brow`).

### Compounds (`compounds.yml`)

```yaml
bergapten:
  humans:
    - photosensitizer
    - carcinogen
    - allergen
  compound only:
    - allergen
    - carcinogen
  not significant in:
    - bee balm
    - fennel
  sources:
    - https://pubchem.ncbi.nlm.nih.gov/compound/2355
  citation:
    - pubchem
```

Each compound is named exactly as it appears in plants' `key constituents` and is listed in `CONSTITUENTS` in [apothecary_validation.py](scripts/apothecary_validation.py). Compounds are in alphabetical order.

- `humans`, `dogs`, `cats`, `horses`, `livestock`, and `birds` list the hazards for that group: `toxic`, `toxic in high doses`, `irritant`, `allergen`, `photosensitizer`, `carcinogen`, or `drug interaction`. Leave out a group with nothing recorded.
- Hazards describe the pure compound. These fields say how much of that carries over to the plants:
  - `plant warning: false` means the hazard comes only from the isolated compound or essential oil, so plants get no note for it.
  - `compound only` lists the hazards that apply only to the isolated compound.
  - `not significant in` lists plants that hold too little of the compound for it to matter.
- `sources` links the exact pages the hazards come from; `citation` lists their bibliography ids.

A plant's `toxicity` describes the whole plant in ordinary use (handling, eating, a tea or tincture), not concentrated extracts. Notes drawn from a compound read "contains X, which ...". Booleans for dogs, cats, and horses follow the ASPCA plant lists where the species matches.

## Validating your changes

Install the dependencies in a virtual environment, then lint with [yamllint](https://yamllint.readthedocs.io/) (rules in [.yamllint](.yamllint)):

```sh
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
yamllint --strict -c .yamllint data
```

yamllint checks syntax, 2-space indentation, trailing spaces, a final newline, spacing after colons, and duplicate keys (which YAML parsers otherwise silently overwrite).

`python scripts/apothecary_validation.py` checks [data/compounds.yml](data/compounds.yml): categories, groups, field names, order, citations, and that every plant in `not significant in` lists the compound.

### Pre-commit

[pre-commit](https://pre-commit.com/) runs yamllint on `data/` and checks that the properties in every data file except `elements.yml` are in the intentions list automatically. A commit that fails is rejected until the file is fixed.

```sh
pre-commit install          # once, to run the checks on each commit
pre-commit run --all-files  # run them manually
```

## Using the data

Two scripts turn the YAML into something an app can use. Both use the virtual environment from [Validating your changes](#validating-your-changes), and both resolve links between entries the same way (see [items.py](scripts/items.py)).

**Items.** Every entry becomes an item with an id of `<collection>:<name>` (`crystals:salt`). Varieties, shades, and months become items of their own with a parent (`crystals:salt/sea`, named `salt (sea)`). They inherit their parent's properties and core properties as well as having their own.

**Links.** An item's `correspondences`, plus single-value fields like `planet`, `element`, `zodiac sign`, `chakra`, `moon phase`, `holidays`, and `color`, name other items. Each name resolves to an item id where one exists. A name like `full (june)` or `cattle (cow)` resolves to the matching variety. A name with no entry yet, such as a deity without a file, is kept as text with no id.

A variety that names nothing of its own for a collection is best treated as having its parent's links for it. For example, sea salt has no element of its own, so it counts as earth like salt. The data leaves that choice to the app.

### PostgreSQL

You need a running PostgreSQL server, for example `brew services start postgresql@16` on macOS, then `createdb book_of_shadows`.

```sh
cp .env.example .env    # then edit DATABASE_URL if your setup differs
python scripts/load_db.py
```

`DATABASE_URL` (default `postgresql://localhost/book_of_shadows`) can be set in `.env` (git-ignored; never commit it) or the environment, or passed as `--url`. Each run drops and recreates the tables below in one transaction, so it is safe to re-run, and entries deleted from the YAML disappear. Nothing else in the database is touched.

| Table | Rows |
| --- | --- |
| `items` | One per entry and sub-entry: `id`, `collection`, `name`, `parent_id`, `relation` (`varieties`, `shades`, `months`), `properties`, `core_properties`, `own_properties`, `citations` (text arrays), and `fields` (JSONB: every other field, such as `type`, `notes`, `toxicity`, and `energy`) |
| `correspondences` | What each item names: `item_id`, `collection`, `name`, `target_id` (the linked item, or NULL), `position` |
| `intentions` | Every allowed property |
| `intention_groups` | `intention` (broad) to `specific` (narrower wording) |
| `sources` | The bibliography: `id` (matches `citations`), `citation`, `data` (JSONB) |

Example queries:

```sql
-- crystals linked to earth
SELECT i.name FROM correspondences c JOIN items i ON i.id = c.item_id
WHERE c.target_id = 'elements:earth' AND i.collection = 'crystals';

-- plants for protection
SELECT name FROM items WHERE collection = 'plants' AND 'protection' = ANY(properties);
```

### JSON

```sh
python scripts/export_json.py            # writes dist/data.json (git-ignored)
python scripts/export_json.py out.json   # or anywhere else
```

The file holds `intentions`, `groups`, `items` (keyed by id, each with resolved `correspondences`), `bibliography`, and `fieldLinks`. The docstring in [export_json.py](scripts/export_json.py) lists every field.

Each link is written once, on the item that names it. To show what names an item (everything that lists earth, say), build the reverse index when loading:

```js
const linkedFrom = new Map()   // target id -> { collection: [source ids] }
for (const item of Object.values(data.items))
  for (const refs of Object.values(item.correspondences))
    for (const { id } of refs) {
      if (!id || id === item.id) continue
      const byType = linkedFrom.get(id) ?? {}
      ;(byType[item.type] ??= []).push(item.id)
      linkedFrom.set(id, byType)
    }
```

Some pairs are linked from both sides (yule names holly, and holly names yule), so remove duplicates if you show both directions in one list.

## Citations

**No new information may be added without a citation.** Every new entry, field, or edit must be backed by a source in [data/bibliography.yml](data/bibliography.yml). Pull requests without citations will not be merged.

### How citations work

All sources live in one file, [data/bibliography.yml](data/bibliography.yml). Each source has a short, descriptive id (`cunningham-herbs`, `healthline-chakras`, ...) and is reused by any entry in any file that draws on it:

```yaml
cunningham-herbs:
  author:
    last: Cunningham
    first: Scott
  title: Cunningham’s Encyclopedia of Magical Herbs
  publisher: Llewellyn Publications
  year: 1985
  citation: Cunningham, Scott. Cunningham’s Encyclopedia of Magical Herbs. Llewellyn Publications, 1985.
```

A data entry lists the ids of its sources in `citation`, always as the last field and always as a list:

```yaml
sunday:
  ruling planet: sun
  properties:
    - healing
  citation:
    - cunningham-herbs
    - vikingeskibsmuseet-weekdays
```

### Adding a source

1. Add a new entry to `data/bibliography.yml` with a short id of the form `author-topic` (lowercase, hyphenated), in alphabetical order.
2. Include the fields that apply: `author` (`last`, `first`), `title`, `publisher` or `website`, `year` or `date`, `url`, and `accessed`.
3. Put the full MLA string in `citation`. [MyBib](https://www.mybib.com/) can format it.
4. Quote any value containing `: ` or `#`, which is common in titles and MLA strings.
5. Add the id to the `citation` list of every data entry the source supports.

If your source is already in the bibliography, just reference its id; do not add it again. A new source gets a new id and is added to the entries it supports alongside the existing ids.

For plants, entries with a `zodiac sign` are credited to `morgana-green-witch` and entries without one to `cunningham-herbs`. When your source supports a plant, add its id as well.

### Rules

- Personal practice (UPG) is valid but is not a citation. It does not belong in this repository unless a published source supports it.
- Only cite what the source says; do not cite a source for information it does not contain.

## Sources and respect

- Correspondences vary between traditions. Note your tradition in the pull request if it is not widely agreed upon.
- Do not copy text verbatim from copyrighted books or websites. Summarize in your own words.
- Herbal and health information is for reference only and is not medical advice. Never recommend ingesting toxic plants.
- Be kind in discussions and reviews. Differing practices are not wrong practices.
