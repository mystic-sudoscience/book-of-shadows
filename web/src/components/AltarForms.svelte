<script>
  // "On my altar" for one item: whether you own it, the forms you have it in, and a note.
  import { altar } from '../lib/state.svelte.js'
  import { formSuggestions } from '../lib/altar.js'

  let { item } = $props()

  const entry = $derived(altar.get(item.id))
  // Forms from this item's parts used and type, then any you've used elsewhere.
  const suggestions = $derived(
    [...new Set([...formSuggestions(item), ...altar.forms])].filter((f) => !entry?.forms.includes(f)),
  )
  let draft = $state('')
  const listId = $derived('forms-' + item.id.replace(/[^a-z0-9]+/gi, '-'))

  // Removing loses the forms and note, so check first when there are any.
  function removeFromAltar() {
    if ((entry.forms.length || entry.note) && !confirm(`Remove ${item.name} from your altar? Its forms and note will be lost.`)) return
    altar.remove(item.id)
  }

  function addDraft() {
    if (!draft.trim()) return
    altar.addForm(item.id, draft)
    draft = ''
  }
</script>

{#if !entry}
  <button class="btn add-altar" onclick={() => altar.add(item.id)}>+ Add to altar</button>
{:else}
<section class="altar">
  <button class="in-altar" onclick={removeFromAltar} title="Click to remove from your altar">
    <span class="on">✓ In my altar</span><span class="off">× Remove from altar</span>
  </button>

  <div class="forms">
    {#each entry.forms as f (f)}
      <span class="form">{f}<button onclick={() => altar.removeForm(item.id, f)} aria-label="Remove {f}">×</button></span>
    {/each}
    <form
      class="add"
      onsubmit={(e) => {
        e.preventDefault()
        addDraft()
      }}
    >
      <input bind:value={draft} list={listId} placeholder={entry.forms.length ? 'Add another form…' : 'What form? e.g. dried flowers'} aria-label="Add a form" />
      <datalist id={listId}>
        {#each suggestions as s (s)}<option value={s}></option>{/each}
      </datalist>
    </form>
  </div>
  {#if !entry.forms.length && suggestions.length}
    <div class="quick">
      {#each suggestions.slice(0, 5) as s (s)}
        <button class="link" onclick={() => altar.addForm(item.id, s)}>+ {s}</button>
      {/each}
    </div>
  {/if}
  <textarea
    rows="2"
    placeholder="Note (where it's kept, how much is left…)"
      aria-label="Note"
      value={entry.note}
      onchange={(e) => altar.setNote(item.id, e.currentTarget.value)}
    ></textarea>
</section>
{/if}

<style>
  .add-altar {
    align-self: flex-start;
    color: var(--muted);
  }
  .add-altar:hover {
    color: var(--text);
  }
  .altar {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px 10px;
    border: 1px solid var(--owned);
    border-radius: 10px;
  }
  .in-altar {
    align-self: flex-start;
    padding: 3px 10px;
    border-radius: 999px;
    border: 1px solid var(--owned);
    background: var(--owned-bg);
    color: var(--owned-text);
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .in-altar .off,
  .in-altar:hover .on,
  .in-altar:focus-visible .on {
    display: none;
  }
  .in-altar:hover .off,
  .in-altar:focus-visible .off {
    display: inline;
  }
  .in-altar:hover,
  .in-altar:focus-visible {
    border-color: var(--warn-text);
    background: var(--warn-bg);
    color: var(--warn-text);
  }
  .forms {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-items: center;
  }
  .form {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 2px 4px 2px 8px;
    border-radius: 999px;
    background: var(--owned-bg);
    color: var(--owned-text);
    font-size: 12px;
  }
  .form button {
    background: none;
    border: 0;
    color: inherit;
    opacity: 0.7;
    cursor: pointer;
    font-size: 14px;
    line-height: 1;
    padding: 0 3px;
  }
  .form button:hover {
    opacity: 1;
  }
  .add {
    flex: 1;
    min-width: 140px;
  }
  input:not([type]),
  textarea {
    width: 100%;
    padding: 4px 8px;
    border: 1px solid var(--border);
    border-radius: 6px;
    background: var(--surface);
    color: var(--text);
    font: inherit;
    font-size: 13px;
  }
  textarea {
    resize: vertical;
  }
  input:focus,
  textarea:focus {
    outline: 2px solid var(--accent);
    outline-offset: -1px;
  }
  .quick {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 10px;
    font-size: 12px;
  }
</style>
