<script lang="ts">
  import { Tabs } from "bits-ui";
  import CodeXmlIcon from "@lucide/svelte/icons/code-xml";
  import SlidersHorizontalIcon from "@lucide/svelte/icons/sliders-horizontal";
  import * as Card from "$lib/components/ui/card";
  import BuilderAgentCodeTab from "./builder-agent-code-tab.svelte";
  import BuilderAgentControlsTab from "./builder-agent-controls-tab.svelte";
  import type { BuilderPanelTab } from "./builder.types";

  let selectedPanelTab = $state<BuilderPanelTab>("controls");
</script>

<Card.Root class="bench-builder-panel">
  <Card.Content class="bench-builder-panel__content">
    <Tabs.Root bind:value={selectedPanelTab} class="bench-builder-tabs">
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

      <Tabs.Content class="m-0" value="controls">
        <BuilderAgentControlsTab />
      </Tabs.Content>

      <Tabs.Content class="m-0 h-full p-4" value="code">
        <BuilderAgentCodeTab />
      </Tabs.Content>
    </Tabs.Root>
  </Card.Content>
</Card.Root>
