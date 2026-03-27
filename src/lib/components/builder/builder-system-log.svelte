<script lang="ts">
  import { ScrollArea } from "bits-ui";
  import type { BuilderLogEntry } from "./builder.types";

  let { entries }: { entries: BuilderLogEntry[] } = $props();
</script>

<!--
  Future work:
  - stream live OpenCode runtime logs into this surface
  - distinguish info, warning, and error events visually
  - preserve per-experience log history for review after prompt runs
-->
<section class="bench-builder-surface bench-builder-terminal">
  <div class="bench-builder-terminal__header">
    <span class="bench-builder-terminal__title">System log</span>
  </div>

  <ScrollArea.Root class="bench-builder-terminal__scroll">
    <ScrollArea.Viewport class="bench-builder-terminal__viewport">
      <ul class="bench-builder-terminal__list">
        {#each entries as entry (entry.id)}
          <li class="bench-builder-terminal__entry">
            <span class="bench-builder-terminal__timestamp">
              [{entry.timestamp}]
            </span>
            <span>{entry.message}</span>
          </li>
        {/each}
      </ul>
    </ScrollArea.Viewport>

    <ScrollArea.Scrollbar
      class="bench-builder-terminal__scrollbar"
      orientation="vertical"
    >
      <ScrollArea.Thumb class="bench-builder-terminal__thumb" />
    </ScrollArea.Scrollbar>
    <ScrollArea.Corner />
  </ScrollArea.Root>
</section>
