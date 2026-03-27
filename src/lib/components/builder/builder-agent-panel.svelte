<script lang="ts">
  import { Tabs } from "bits-ui";
  import CodeXmlIcon from "@lucide/svelte/icons/code-xml";
  import SlidersHorizontalIcon from "@lucide/svelte/icons/sliders-horizontal";
  import * as Card from "$lib/components/ui/card";

  type BuilderPanelTab = "controls" | "code";

  let selectedPanelTab = $state<BuilderPanelTab>("controls");
</script>

<Card.Root class="h-full">
  <Card.Content class="h-[calc(100%-6.5rem)] p-0">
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

      <Tabs.Content class="m-0 p-4" value="controls">
        <div class="grid gap-4">
          <Card.Root>
            <Card.Header>
              <Card.Title>Prompt</Card.Title>
              <Card.Description>Top panel area.</Card.Description>
            </Card.Header>
            <Card.Content>
              <div class="rounded-lg border border-dashed p-6">
                <p class="bench-text">Empty prompt stage.</p>
              </div>
            </Card.Content>
          </Card.Root>

          <Card.Root>
            <Card.Header>
              <Card.Title>Controls</Card.Title>
              <Card.Description>Middle panel area.</Card.Description>
            </Card.Header>
            <Card.Content>
              <div class="rounded-lg border border-dashed p-6">
                <p class="bench-text">Empty controls stage.</p>
              </div>
            </Card.Content>
          </Card.Root>

          <div class="grid gap-4 lg:grid-cols-2">
            <Card.Root class="min-h-56">
              <Card.Header>
                <Card.Title>Log</Card.Title>
                <Card.Description>Lower-left panel area.</Card.Description>
              </Card.Header>
              <Card.Content>
                <div class="rounded-lg border border-dashed p-6">
                  <p class="bench-text">Empty log stage.</p>
                </div>
              </Card.Content>
            </Card.Root>

            <Card.Root class="min-h-56">
              <Card.Header>
                <Card.Title>Versioning</Card.Title>
                <Card.Description>Lower-right panel area.</Card.Description>
              </Card.Header>
              <Card.Content>
                <div class="rounded-lg border border-dashed p-6">
                  <p class="bench-text">Empty versioning stage.</p>
                </div>
              </Card.Content>
            </Card.Root>
          </div>
        </div>
      </Tabs.Content>

      <Tabs.Content class="m-0 h-full p-4" value="code">
        <Card.Root class="h-full">
          <Card.Header>
            <Card.Title>Code editor</Card.Title>
            <Card.Description>Second tab area.</Card.Description>
          </Card.Header>
          <Card.Content>
            <div class="rounded-lg border border-dashed p-6">
              <p class="bench-text">Empty code stage.</p>
            </div>
          </Card.Content>
        </Card.Root>
      </Tabs.Content>
    </Tabs.Root>
  </Card.Content>
</Card.Root>
