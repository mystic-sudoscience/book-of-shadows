<script>
  // The chakras a set of items focuses on, root to crown; chakras none of them touch are left out.
  import { CHAKRAS, coverage } from '../lib/spell.js'

  let { items, onselect } = $props()

  const focused = $derived(coverage(items, 'chakra', CHAKRAS).filter((c) => c.items.length))
</script>

{#if focused.length}
  <div class="pills">
    {#each focused as c (c.value)}
      <button class="pill" title="{c.value}: {c.items.join(', ')}" onclick={() => onselect(c.id)}
        >{c.value}{#if c.items.length > 1}<span class="x">×{c.items.length}</span>{/if}</button
      >
    {/each}
  </div>
{:else}
  <p class="muted">None of these components name a chakra.</p>
{/if}

<style>
  .pills {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .pill {
    padding: 2px 8px;
    border-radius: 999px;
    border: 1px solid var(--accent);
    background: var(--surface-2);
    color: var(--text);
    font: inherit;
    font-size: 12px;
    cursor: pointer;
    text-transform: capitalize;
  }
  .x {
    margin-left: 4px;
    color: var(--muted);
    font-size: 11px;
  }
  p {
    margin: 0;
    font-size: 12px;
  }
</style>
