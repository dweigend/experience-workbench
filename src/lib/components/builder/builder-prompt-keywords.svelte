<script lang="ts">
  import { Badge } from "$lib/components/ui/badge";
  import type { BuilderPromptKeyword } from "./builder.types";

  let { keywords }: { keywords: BuilderPromptKeyword[] } = $props();
</script>

<!--
  Future work:
  - infer keywords from the current prompt draft automatically
  - merge generated inspiration with a curated prompt-library taxonomy
-->
<section class="bench-builder-keywords">
  <div class="bench-builder-keywords__list">
    {#each keywords as keyword (keyword.id)}
      <Badge class="bench-builder-keywords__chip" variant="secondary">
        {keyword.label}
      </Badge>
    {/each}
  </div>
</section>
