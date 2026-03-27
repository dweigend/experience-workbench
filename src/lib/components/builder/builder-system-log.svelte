<script lang="ts">
  import { ScrollArea } from "bits-ui";
  import { Badge } from "$lib/components/ui/badge";
  import * as Card from "$lib/components/ui/card";
  import type { BuilderLogEntry } from "./builder.types";

  let { entries }: { entries: BuilderLogEntry[] } = $props();
</script>

<Card.Root class="h-full">
  <Card.Content class="bench-builder-terminal">
    <div class="bench-builder-terminal__header">
      <span class="bench-builder-terminal__title">System log</span>
      <Badge variant="outline">TODO</Badge>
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

    <p class="bench-text">
      TODO: Stream live OpenCode events, step status, and file-edit diagnostics
      into this terminal view.
    </p>
  </Card.Content>
</Card.Root>
