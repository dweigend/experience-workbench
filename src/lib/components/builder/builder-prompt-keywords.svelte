<script lang="ts">
  import { Badge } from "$lib/components/ui/badge";
  import type { BuilderPromptKeyword } from "./builder.types";

  let { keywords }: { keywords: BuilderPromptKeyword[] } = $props();
</script>

<section class="bench-builder-keywords">
  <div class="bench-builder-keywords__list">
    {#each keywords as keyword (keyword.id)}
      <Badge class="bench-builder-keywords__chip" variant="secondary">
        {keyword.label}
      </Badge>
    {/each}
  </div>

  <p class="bench-text">
    TODO: Generate inspiration keywords from the current draft instead of fixed
    examples.
  </p>
</section>
