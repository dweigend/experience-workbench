<script lang="ts">
  import CodeXmlIcon from "@lucide/svelte/icons/code-xml";
  import SlidersHorizontalIcon from "@lucide/svelte/icons/sliders-horizontal";
  import * as Card from "$lib/components/ui/card";
  import * as Tabs from "$lib/components/ui/tabs";
  import { Textarea } from "$lib/components/ui/textarea";
  import type {
    BuilderModule,
    BuilderPageData,
    BuilderPageForm,
  } from "./builder.types";

  type BuilderPanelTab = "controls" | "code";

  interface Props {
    data: BuilderPageData;
    form: BuilderPageForm;
    selectedExperienceId: string;
    selectedModuleId: string;
    selectedModule: BuilderModule | undefined;
  }

  let {
    data,
    form,
    selectedExperienceId,
    selectedModuleId,
    selectedModule,
  }: Props = $props();

  let selectedPanelTab = $state<BuilderPanelTab>("controls");
  let promptDraft = $state("");

  $effect(() => {
    promptDraft = form?.prompt ?? "";
  });
</script>

<Card.Root class="h-full">
  <Card.Header class="border-b pb-4">
    <div class="space-y-2">
      <Card.Title>Agent panel</Card.Title>
      <Card.Description>
        The new builder starts from a clean slate. We will add prompting,
        controls, logging, and code editing step by step.
      </Card.Description>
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
              <Card.Description>
                Primary instruction area for the selected capability.
              </Card.Description>
            </Card.Header>
            <Card.Content>
              <Textarea
                bind:value={promptDraft}
                name="prompt"
                placeholder="Prompt input comes back in the next step."
              />
            </Card.Content>
          </Card.Root>

          <Card.Root>
            <Card.Header>
              <Card.Title>Controls</Card.Title>
              <Card.Description>
                Dynamic controls will be added after the panel layout is
                finalized.
              </Card.Description>
            </Card.Header>
            <Card.Content>
              <div class="rounded-lg border border-dashed p-6">
                <p class="bench-text">
                  Empty placeholder for generated controls.
                </p>
              </div>
            </Card.Content>
          </Card.Root>

          <div class="grid gap-4 lg:grid-cols-2">
            <Card.Root class="min-h-56">
              <Card.Header>
                <Card.Title>Log</Card.Title>
                <Card.Description
                  >Reserved for future OpenCode streaming output.</Card.Description
                >
              </Card.Header>
              <Card.Content>
                <div class="rounded-lg border border-dashed p-6">
                  <p class="bench-text">Log stream placeholder.</p>
                </div>
              </Card.Content>
            </Card.Root>

            <Card.Root class="min-h-56">
              <Card.Header>
                <Card.Title>Versioning</Card.Title>
                <Card.Description
                  >Reserved for checkpoints and tree navigation.</Card.Description
                >
              </Card.Header>
              <Card.Content>
                <div class="rounded-lg border border-dashed p-6">
                  <p class="bench-text">Versioning placeholder.</p>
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
            <Card.Description>
              Reserved for the future embedded editor. We will wire CodeMirror
              in a dedicated step.
            </Card.Description>
          </Card.Header>
          <Card.Content>
            <div class="rounded-lg border border-dashed p-6">
              <p class="bench-text">
                Empty placeholder for the new editor surface.
                {#if selectedModule}
                  Current capability: {selectedModule.fileName}
                {/if}
              </p>
            </div>
          </Card.Content>
        </Card.Root>
      </Tabs.Content>
    </Tabs.Root>
  </Card.Content>
</Card.Root>
