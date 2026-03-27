<script lang="ts">
  import {
    builderControlDefinitions,
    builderPromptKeywords,
    builderSystemLogEntries,
    builderVersionEntries,
  } from "./builder-agent-panel.data";
  import BuilderControlsSurface from "./builder-controls-surface.svelte";
  import BuilderPromptInput from "./builder-prompt-input.svelte";
  import BuilderPromptKeywords from "./builder-prompt-keywords.svelte";
  import BuilderSystemLog from "./builder-system-log.svelte";
  import BuilderVersionHistory from "./builder-version-history.svelte";

  let promptText = $state("");
</script>

<div class="bench-builder-panel__body">
  <div class="bench-builder-prompt-block">
    <BuilderPromptInput bind:value={promptText} />
    <BuilderPromptKeywords keywords={builderPromptKeywords} />
  </div>

  <BuilderControlsSurface controls={builderControlDefinitions} />

  <div class="bench-builder-panel__footer-grid">
    <BuilderSystemLog entries={builderSystemLogEntries} />
    <BuilderVersionHistory entries={builderVersionEntries} />
  </div>
</div>
