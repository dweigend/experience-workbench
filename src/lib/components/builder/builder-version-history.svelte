<script lang="ts">
  import { Badge } from "$lib/components/ui/badge";
  import * as Card from "$lib/components/ui/card";
  import type { BuilderVersionEntry } from "./builder.types";

  let { entries }: { entries: BuilderVersionEntry[] } = $props();
</script>

<Card.Root class="h-full">
  <Card.Content class="bench-builder-version-history">
    <div class="bench-builder-version-history__header">
      <span class="bench-builder-version-history__title">Version history</span>
      <Badge variant="outline">TODO</Badge>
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

    <p class="bench-text">
      TODO: Add safe rollback, named checkpoints, and designer-friendly restore
      actions without exposing raw Git workflows.
    </p>
  </Card.Content>
</Card.Root>
