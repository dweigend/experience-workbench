<script lang="ts">
  import { Tabs } from "bits-ui";
  import ChevronLeftIcon from "@lucide/svelte/icons/chevron-left";
  import CodeXmlIcon from "@lucide/svelte/icons/code-xml";
  import SlidersHorizontalIcon from "@lucide/svelte/icons/sliders-horizontal";
  import { Button } from "$lib/components/ui/button";
  import * as Card from "$lib/components/ui/card";
  import BuilderAgentCodeTab from "./builder-agent-code-tab.svelte";
  import BuilderAgentControlsTab from "./builder-agent-controls-tab.svelte";
  import type {
    BuilderPageData,
    BuilderPageForm,
    BuilderPanelTab,
  } from "./builder.types";

  let {
    data,
    form,
    onToggleCollapse,
  }: {
    data: BuilderPageData;
    form: BuilderPageForm | null | undefined;
    onToggleCollapse: () => void;
  } = $props();

  let selectedPanelTab = $state<BuilderPanelTab>("controls");

  // The page owns the width/layout switch; this component only renders the expanded surface.
  const collapseButtonLabel = "Collapse builder panel";
</script>

<Card.Root class="bench-builder-panel">
  <Card.Content class="bench-builder-panel__content">
    <!-- Expanded mode restores the full tabbed builder surface. -->
    <Tabs.Root bind:value={selectedPanelTab} class="bench-builder-tabs">
      <div class="bench-builder-panel__header">
        <div class="bench-builder-tabs__frame">
          <Tabs.List class="bench-builder-tabs__list">
            <Tabs.Trigger class="bench-builder-tabs__trigger" value="controls">
              <SlidersHorizontalIcon />
              Controls
            </Tabs.Trigger>
            <Tabs.Trigger class="bench-builder-tabs__trigger" value="code">
              <CodeXmlIcon />
              Code
            </Tabs.Trigger>
          </Tabs.List>
        </div>

        <Button
          aria-label={collapseButtonLabel}
          class="bench-builder-panel__toggle"
          onclick={onToggleCollapse}
          size="icon-lg"
          type="button"
          variant="outline"
        >
          <ChevronLeftIcon />
        </Button>
      </div>

      <Tabs.Content class="m-0" value="controls">
        <BuilderAgentControlsTab {data} {form} />
      </Tabs.Content>

      <Tabs.Content class="m-0 h-full p-4" value="code">
        <BuilderAgentCodeTab {data} {form} />
      </Tabs.Content>
    </Tabs.Root>
  </Card.Content>
</Card.Root>
