<script>
  // Your altar: everything you own, the forms you have it in, filterable by type, form,
  // text and intention.
  import Chip from './Chip.svelte'
  import { matchingProps, relatedTo, toxicityWarning } from '../lib/data.js'
  import { typeInfo, itemColor } from '../lib/types.js'
  import { OWNABLE } from '../lib/altar.js'
  import { altar, spell } from '../lib/state.svelte.js'

  /** intentions: filter to items matching all of these (added from the search box above). */
  let { exact = false, intentions = [], selectedId = null, onselect, onremoveintention, onexplore } = $props()

  let text = $state('')
  let type = $state(null)
  let form = $state(null)

  const all = $derived(altar.items.sort((a, b) => a.name.localeCompare(b.name)))
  const typeCounts = $derived(OWNABLE.map((t) => ({ type: t, n: all.filter((it) => it.type === t).length })).filter((t) => t.n))
  const matchesOf = (it) => intentions.filter((a) => matchingProps(it, a, exact).length)

  const shown = $derived.by(() => {
    const q = text.trim().toLowerCase()
    return all.filter((it) => {
      const e = altar.get(it.id)
      if (type && it.type !== type) return false
      if (form && !e.forms.includes(form)) return false
      if (q && ![it.name, e.note, ...e.forms].some((s) => s.toLowerCase().includes(q))) return false
      return matchesOf(it).length === intentions.length
    })
  })
  const groups = $derived(OWNABLE.map((t) => ({ type: t, list: shown.filter((it) => it.type === t) })).filter((g) => g.list.length))
  const filtering = $derived(!!(text.trim() || type || form || intentions.length))
  const related = (a) => (exact ? [] : [...relatedTo(a)].slice(1))

  function clearFilters() {
    text = ''
    type = null
    form = null
    for (const a of intentions) onremoveintention(a)
  }

  // --- backup --------------------------------------------------------------
  let message = $state('')
  function exportAltar() {
    const blob = new Blob([altar.toCsv()], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `altar-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  async function importAltar(e) {
    const file = e.currentTarget.files?.[0]
    e.currentTarget.value = ''
    if (!file) return
    try {
      const text = await file.text()
      if (all.length && !confirm(`Replace the ${all.length} items on your altar with the ones in ${file.name}?`)) return
      message = `Imported ${altar.import(text)} items.`
    } catch (err) {
      message = `Couldn't read ${file.name}: ${err.message}`
    }
  }
</script>

<div class="page">
  <header class="head">
    <h2>My altar <span class="n">{all.length}</span></h2>
    <div class="tools">
      {#if all.length}<button class="btn" onclick={exportAltar} title="Download your altar as a CSV">Export CSV</button>{/if}
      <label class="btn" title="Replace your altar with a CSV (type, name, forms, note)">Import CSV<input type="file" accept="text/csv,.csv,application/json,.json" onchange={importAltar} hidden /></label>
    </div>
  </header>
  <p class="saved" class:error={altar.saving.status === 'error'}>
    {#if altar.saving.status === 'file'}Saved to <code>{altar.saving.file}</code>
    {:else if altar.saving.status === 'error'}Couldn't save to <code>{altar.saving.file}</code>: {altar.saving.error}
    {:else if altar.saving.status === 'browser'}Saved in this browser only. Run the app with <code>npm run dev</code> to save to <code>data/altar.csv</code>, or use Export CSV.
    {/if}
  </p>
  {#if message}<p class="muted" role="status">{message}</p>{/if}

  {#if !all.length}
    <div class="empty">
      <p>Keep track of the plants, crystals and metals you have, and the form you have each in: tea tree as essential oil, hibiscus as dried flowers.</p>
      <p class="muted">Search for something you own above to add it, or open any plant, crystal or metal and tick <strong>I have this</strong>.</p>
    </div>
  {:else}
    <section class="filters">
      <input type="search" bind:value={text} placeholder="Filter by name, form or note…" aria-label="Filter your altar" />
      {#if typeCounts.length > 1}
        <div class="pills" role="group" aria-label="Type">
          {#each typeCounts as t (t.type)}
            <button class="pill" class:on={type === t.type} aria-pressed={type === t.type} onclick={() => (type = type === t.type ? null : t.type)}>
              <span class="dot" style:background={typeInfo(t.type).color}></span>{typeInfo(t.type).label} <span class="c">{t.n}</span>
            </button>
          {/each}
        </div>
      {/if}
      {#if altar.forms.length}
        <div class="pills" role="group" aria-label="Form">
          {#each altar.forms as f (f)}
            <button class="pill form" class:on={form === f} aria-pressed={form === f} onclick={() => (form = form === f ? null : f)}>{f}</button>
          {/each}
        </div>
      {/if}
      <div class="pills">
        {#each intentions as a (a)}
          <Chip color="var(--accent)" dot={false} more={related(a)} onremove={() => onremoveintention(a)} removeLabel="Remove {a}">{a}</Chip>
        {/each}
        {#if intentions.length}
          <button class="link" onclick={onexplore} title="Open these intentions in the explorer, showing only what you own">Explore with what I own →</button>
        {:else}
          <span class="muted hint">Search an intention above to see what you have for it.</span>
        {/if}
      </div>
    </section>

    {#if !shown.length}
      <p class="muted">Nothing on your altar matches. <button class="link" onclick={clearFilters}>Clear filters</button></p>
    {:else}
      {#if filtering}<p class="muted">{shown.length} of {all.length} · <button class="link" onclick={clearFilters}>Clear filters</button></p>{/if}
      {#each groups as g (g.type)}
        <section>
          <h3 class="label">{typeInfo(g.type).label} <span class="n">{g.list.length}</span></h3>
          <ul>
            {#each g.list as it (it.id)}
              {@const e = altar.get(it.id)}
              {@const inSpell = spell.has(it.id)}
              <li class:selected={selectedId === it.id}>
                <span class="dot" style:background={itemColor(it)}></span>
                <div class="main">
                  <button class="name" onclick={() => onselect(it.id)}>{it.name}</button>
                  {#if toxicityWarning(it)}<span class="warn" title="Toxicity warning — see details">⚠</span>{/if}
                  {#each e.forms as f (f)}<span class="form-tag">{f}</span>{/each}
                  {#if !e.forms.length}<button class="link add-form" onclick={() => onselect(it.id)}>add form</button>{/if}
                  {#if e.note}<div class="note">{e.note}</div>{/if}
                </div>
                {#if intentions.length > 1}<span class="badge">{intentions.length}/{intentions.length}</span>{/if}
                <button class="btn small" class:on={inSpell} onclick={() => spell.toggle(it.id)}>{inSpell ? '✓ In spell' : '+ Spell'}</button>
              </li>
            {/each}
          </ul>
        </section>
      {/each}
    {/if}
  {/if}

  {#if altar.missing.length}
    <section class="missing">
      <h3 class="label">No longer in the data</h3>
      <p class="muted">These were on your altar but the item was renamed or removed. Find the new name and re-add it, then remove the old one.</p>
      <ul>
        {#each altar.missing as id (id)}
          {@const e = altar.entries[id]}
          <li>
            <div class="main">
              <span class="name static">{id.split(':').slice(1).join(':')}</span>
              {#each e.forms as f (f)}<span class="form-tag">{f}</span>{/each}
              {#if e.note}<div class="note">{e.note}</div>{/if}
            </div>
            <button class="btn small" onclick={() => altar.remove(id)}>Remove</button>
          </li>
        {/each}
      </ul>
    </section>
  {/if}
</div>

<style>
  .page {
    max-width: 880px;
    margin: 0 auto;
    padding: 20px 24px 48px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  h2 {
    flex: 1;
    margin: 0;
    font-family: var(--font-display);
    font-size: 30px;
    font-weight: 600;
  }
  .n {
    font-family: var(--font-ui);
    color: var(--muted);
    font-weight: 400;
    font-size: 0.6em;
  }
  h3 .n {
    font-size: inherit;
  }
  .tools {
    display: flex;
    gap: 6px;
  }
  p {
    margin: 0;
  }
  .saved {
    margin-top: -12px;
    color: var(--muted);
    font-size: 12px;
  }
  .saved.error {
    color: var(--warn-text);
  }
  code {
    font-size: 0.95em;
  }
  .empty {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 560px;
  }
  .filters {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .filters input {
    max-width: 360px;
    padding: 6px 10px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
    color: var(--text);
    font: inherit;
  }
  .filters input:focus {
    outline: 2px solid var(--accent);
    outline-offset: -1px;
  }
  .pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 10px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font: inherit;
    font-size: 12px;
    cursor: pointer;
  }
  .pill:hover {
    border-color: var(--accent);
  }
  .pill.on {
    background: var(--surface-2);
    border-color: var(--accent);
    color: var(--accent-text);
    font-weight: 600;
  }
  .pill.form.on {
    background: var(--owned-bg);
    border-color: var(--owned);
    color: var(--owned-text);
  }
  .pill .c {
    color: var(--muted);
    font-weight: 400;
  }
  .hint {
    font-size: 12px;
  }
  section {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 4px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--surface);
  }
  li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 8px;
    border-radius: 6px;
  }
  li:hover,
  li.selected {
    background: var(--surface-2);
  }
  li.selected {
    box-shadow: inset 2px 0 0 var(--accent);
  }
  .main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
  }
  .name {
    background: none;
    border: 0;
    padding: 0;
    color: var(--text);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
    text-transform: capitalize;
    text-align: left;
  }
  .name.static {
    cursor: default;
  }
  .form-tag {
    padding: 0 7px;
    border-radius: 999px;
    background: var(--owned-bg);
    color: var(--owned-text);
    font-size: 12px;
  }
  .add-form {
    font-size: 12px;
  }
  .note {
    flex-basis: 100%;
    color: var(--muted);
    font-size: 12px;
    white-space: pre-line;
  }
  .small {
    padding: 2px 8px;
    font-size: 12px;
    white-space: nowrap;
  }
  .small.on {
    color: var(--accent-text);
    border-color: var(--accent);
  }
  .missing ul {
    border-style: dashed;
  }
  @media (max-width: 600px) {
    .page {
      padding: 16px 16px 40px;
    }
    h2 {
      font-size: 24px;
    }
  }
</style>
