<script lang="ts">
  import CodeXmlIcon from "@lucide/svelte/icons/code-xml";
  import SlidersHorizontalIcon from "@lucide/svelte/icons/sliders-horizontal";
  import * as Card from "$lib/components/ui/card";
  import * as Tabs from "$lib/components/ui/tabs";

  type BuilderPanelTab = "controls" | "code";

  let selectedPanelTab = $state<BuilderPanelTab>("controls");
</script>

<Card.Root class="h-full">
  <Card.Header class="border-b pb-4">
    <div class="space-y-2">
      <Card.Title>Agent panel</Card.Title>
      <Card.Description>Center workspace area.</Card.Description>
    </div>
  </Card.Header>

  <Card.Content class="h-[calc(100%-6.5rem)] p-0">
    <Tabs.Root bind:value={selectedPanelTab}>
      <Tabs.List
        class="grid w-full grid-cols-2 rounded-none border-b bg-transparent p-0"
      >
        <Tabs.Trigger class="rounded-none border-r py-3" value="controls">
          <SlidersHorizontalIcon />
          Controls
        </Tabs.Trigger>
        <Tabs.Trigger class="rounded-none py-3" value="code">
          <CodeXmlIcon />
          Code
        </Tabs.Trigger>
      </Tabs.List>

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
