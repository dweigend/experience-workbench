<script lang="ts">
  import type { BuilderVersionEntry } from "./builder.types";

  let { entries }: { entries: BuilderVersionEntry[] } = $props();
</script>

<!--
  Future work:
  - attach version history to each experience or builder session
  - expose safe restore actions instead of raw Git operations
  - capture prompt metadata and changed files for every checkpoint
-->
<section class="bench-builder-surface bench-builder-version-history">
  <div class="bench-builder-version-history__header">
    <span class="bench-builder-version-history__title">Version history</span>
  </div>

  <div class="bench-builder-version-history__list" role="list">
    {#each entries as entry (entry.id)}
      <button
        class="bench-builder-version-history__item"
        data-current={entry.current}
        type="button"
      >
        <span class="bench-builder-version-history__marker"></span>
        <span class="bench-builder-version-history__copy">
          <span class="bench-builder-version-history__label">
            {entry.label}
          </span>
          <span class="bench-builder-version-history__summary">
            {entry.summary}
          </span>
        </span>
      </button>
    {/each}
  </div>
</section>
