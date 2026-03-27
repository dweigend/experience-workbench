<script lang="ts">
  import GripIcon from "@lucide/svelte/icons/grip";
  import { Badge } from "$lib/components/ui/badge";
  import * as Card from "$lib/components/ui/card";
  import BuilderControlSlider from "./builder-control-slider.svelte";
  import type { BuilderControlDefinition } from "./builder.types";

  let { controls }: { controls: BuilderControlDefinition[] } = $props();
</script>

<Card.Root>
  <Card.Content class="bench-builder-section">
    <div class="bench-builder-section__heading">
      <div class="bench-builder-section__eyebrow">
        <GripIcon />
        <span>Custom controls</span>
      </div>
      <Badge variant="outline">TODO</Badge>
    </div>

    <p class="bench-text">
      Controls should later be discovered from builder code and prompt-defined
      control surfaces, not from static mock data.
    </p>

    <div class="bench-builder-control-list">
      {#each controls as control (control.id)}
        <BuilderControlSlider {control} />
      {/each}
    </div>
  </Card.Content>
</Card.Root>
