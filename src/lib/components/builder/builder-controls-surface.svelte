<script lang="ts">
  import GripIcon from "@lucide/svelte/icons/grip";
  import BuilderControlSlider from "./builder-control-slider.svelte";
  import type { BuilderControlDefinition } from "./builder.types";

  let { controls }: { controls: BuilderControlDefinition[] } = $props();
</script>

<!--
  Future work:
  - derive controls from builder module metadata instead of static mock data
  - support additional control types such as color pickers and toggles
  - sync control changes back into the selected experience safely
-->
<section class="bench-builder-surface bench-builder-section">
  <div class="bench-builder-section__heading">
    <div class="bench-builder-section__eyebrow">
      <GripIcon />
      <span>Custom controls</span>
    </div>
  </div>

  <div class="bench-builder-control-list">
    {#each controls as control (control.id)}
      <BuilderControlSlider {control} />
    {/each}
  </div>
</section>
