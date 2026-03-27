<script lang="ts">
  import BookOpenTextIcon from "@lucide/svelte/icons/book-open-text";
  import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
  import ExpandIcon from "@lucide/svelte/icons/expand";
  import WandSparklesIcon from "@lucide/svelte/icons/wand-sparkles";
  import { Button } from "$lib/components/ui/button";
  import { Textarea } from "$lib/components/ui/textarea";
  import * as Tooltip from "$lib/components/ui/tooltip";

  let { value = $bindable("") }: { value?: string } = $props();
</script>

<!--
  Future work:
  - wire the wand button to an OpenCode-based prompt enhancement action
  - open a dedicated prompt-library browser from the lower-left action
  - support expanded editing mode for longer prompts and side-by-side review
-->
<section class="bench-builder-prompt-surface">
  <div class="bench-builder-prompt-surface__header">
    <div class="bench-builder-prompt-surface__title">
      <ChevronDownIcon />
      <span>Prompt</span>
    </div>

    <Tooltip.Root>
      <Tooltip.Trigger>
        {#snippet child({ props })}
          <Button
            {...props}
            aria-label="Improve prompt"
            class="bench-builder-prompt-surface__icon-button"
            size="icon-sm"
            type="button"
            variant="secondary"
          >
            <WandSparklesIcon />
          </Button>
        {/snippet}
      </Tooltip.Trigger>
      <Tooltip.Content side="left">
        Improve prompt
      </Tooltip.Content>
    </Tooltip.Root>
  </div>

  <Textarea
    bind:value
    data-slot="builder-prompt-textarea"
    class="bench-builder-prompt-surface__textarea"
    placeholder="Describe the 3D scene architecture..."
  />

  <div class="bench-builder-prompt-surface__footer">
    <Tooltip.Root>
      <Tooltip.Trigger>
        {#snippet child({ props })}
          <Button
            {...props}
            aria-label="Prompt library"
            class="bench-builder-prompt-surface__footer-button"
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <BookOpenTextIcon />
          </Button>
        {/snippet}
      </Tooltip.Trigger>
      <Tooltip.Content side="bottom">
        Prompt library
      </Tooltip.Content>
    </Tooltip.Root>

    <Tooltip.Root>
      <Tooltip.Trigger>
        {#snippet child({ props })}
          <Button
            {...props}
            aria-label="Expand prompt"
            class="bench-builder-prompt-surface__footer-button"
            size="icon-sm"
            type="button"
            variant="secondary"
          >
            <ExpandIcon />
          </Button>
        {/snippet}
      </Tooltip.Trigger>
      <Tooltip.Content side="bottom">
        Expand prompt
      </Tooltip.Content>
    </Tooltip.Root>
  </div>
</section>
