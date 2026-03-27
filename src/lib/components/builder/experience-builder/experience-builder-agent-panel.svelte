<script lang="ts">
  import CodeXmlIcon from "@lucide/svelte/icons/code-xml";
  import GitBranchPlusIcon from "@lucide/svelte/icons/git-branch-plus";
  import LogsIcon from "@lucide/svelte/icons/logs";
  import SlidersHorizontalIcon from "@lucide/svelte/icons/sliders-horizontal";
  import WandSparklesIcon from "@lucide/svelte/icons/wand-sparkles";
  import { Button } from "$lib/components/ui/button";
  import * as Card from "$lib/components/ui/card";
  import { ScrollArea } from "$lib/components/ui/scroll-area";
  import { Slider } from "$lib/components/ui/slider";
  import { Switch } from "$lib/components/ui/switch";
  import * as Tabs from "$lib/components/ui/tabs";
  import { Textarea } from "$lib/components/ui/textarea";
  import type {
    BuilderModule,
    ExperienceBuilderData,
    ExperienceBuilderForm,
  } from "./experience-builder.types";

  type BuilderPanelTab = "controls" | "code";
  type MockControl =
    | {
        id: string;
        label: string;
        type: "slider";
        value: number;
        min: number;
        max: number;
        step: number;
        unit?: string;
      }
    | {
        id: string;
        label: string;
        type: "color";
        value: string;
      }
    | {
        id: string;
        label: string;
        type: "boolean";
        value: boolean;
      };

  interface Props {
    data: ExperienceBuilderData;
    form: ExperienceBuilderForm;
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

  const promptSuggestionsByModuleId: Record<string, string[]> = {
    environment: [
      "Add denser fog layers",
      "Warm up the sky tint",
      "Make sunlight softer",
    ],
    parameters: [
      "Add a new terrain control",
      "Group world controls more clearly",
      "Add a color control",
    ],
    player: [
      "Make turning smoother",
      "Increase base speed",
      "Reduce camera roll",
    ],
    shaders: [
      "Add a subtle rim light",
      "Cool down the material tint",
      "Add animated glow",
    ],
    world: [
      "Raise the terrain amplitude",
      "Add floating landmarks",
      "Make terrain less noisy",
    ],
  };

  const codePreviewByModuleId: Record<string, string> = {
    environment: `// environment.ts\nimport { Color, Fog } from "three";\n\nexport function applyEnvironment(scene) {\n  scene.fog = new Fog(new Color("#79b8ff"), 24, 180);\n  // TODO: move sun presets into focused helpers\n}\n`,
    parameters: `// parameters.ts\nexport const parameters = [\n  {\n    id: "terrainAmplitude",\n    label: "Terrain Height",\n    min: 8,\n    max: 36,\n    default: 18,\n    step: 1,\n  },\n];\n`,
    player: `// player.ts\nexport function updatePlayer(player, input, delta) {\n  const targetSpeed = input.accelerate ? 22 : 14;\n  player.speed += (targetSpeed - player.speed) * delta * 2.4;\n}\n`,
    world: `// world.ts\nexport function buildWorld(state) {\n  state.terrain = createTerrain({\n    amplitude: 18,\n    frequency: 0.0035,\n  });\n}\n`,
  };

  const mockControlsByModuleId: Record<string, MockControl[]> = {
    environment: [
      {
        id: "fogFar",
        label: "Fog Far",
        type: "slider",
        value: 180,
        min: 80,
        max: 260,
        step: 5,
        unit: "m",
      },
      {
        id: "sunIntensity",
        label: "Sun Intensity",
        type: "slider",
        value: 1.4,
        min: 0,
        max: 3,
        step: 0.1,
      },
      { id: "skyTint", label: "Sky Tint", type: "color", value: "#79b8ff" },
    ],
    parameters: [
      {
        id: "terrainAmplitude",
        label: "Terrain Height",
        type: "slider",
        value: 18,
        min: 8,
        max: 36,
        step: 1,
        unit: "m",
      },
      {
        id: "terrainFrequency",
        label: "Terrain Frequency",
        type: "slider",
        value: 0.0035,
        min: 0.0015,
        max: 0.008,
        step: 0.0005,
      },
      { id: "accentMode", label: "Accent Mode", type: "boolean", value: true },
    ],
    player: [
      {
        id: "baseSpeed",
        label: "Base Speed",
        type: "slider",
        value: 18,
        min: 6,
        max: 36,
        step: 1,
        unit: "m/s",
      },
      {
        id: "lerpAlpha",
        label: "Smoothing",
        type: "slider",
        value: 0.14,
        min: 0.05,
        max: 0.3,
        step: 0.01,
      },
      {
        id: "rollYawMultiplier",
        label: "Turn Sensitivity",
        type: "slider",
        value: 1.5,
        min: 0.8,
        max: 3,
        step: 0.1,
      },
    ],
    world: [
      {
        id: "terrainAmplitude",
        label: "Terrain Height",
        type: "slider",
        value: 18,
        min: 8,
        max: 36,
        step: 1,
        unit: "m",
      },
      {
        id: "terrainFrequency",
        label: "Terrain Frequency",
        type: "slider",
        value: 0.0035,
        min: 0.0015,
        max: 0.008,
        step: 0.0005,
      },
      {
        id: "floatingMarkers",
        label: "Floating Markers",
        type: "boolean",
        value: true,
      },
    ],
  };

  const promptSuggestions = $derived(
    promptSuggestionsByModuleId[selectedModuleId] ?? [
      "Clarify the file responsibility",
      "Add one focused control",
      "Keep the edit tightly scoped",
    ],
  );
  const mockControls = $derived(mockControlsByModuleId[selectedModuleId] ?? []);
  const codePreview = $derived(
    codePreviewByModuleId[selectedModuleId] ??
      `// ${selectedModule?.fileName ?? "module.ts"}\n// ${selectedModule?.description ?? "Select a capability to inspect its code surface."}\n`,
  );
  const latestResponse = $derived(form?.answer ?? form?.error ?? "");

  $effect(() => {
    promptDraft = form?.prompt ?? "";
  });
</script>

<Card.Root class="h-full">
  <Card.Header class="border-b pb-4">
    <div class="space-y-2">
      <Card.Title>{selectedModule?.title ?? "Agent panel"}</Card.Title>
      <Card.Description>
        {selectedModule?.description ??
          "Choose a capability on the left to scope prompts, controls, and code to one builder file."}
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
        <div class="grid gap-4 xl:grid-rows-[auto_auto_1fr]">
          <Card.Root>
            <Card.Header>
              <Card.Title>Prompt input</Card.Title>
              <Card.Description>
                The next edit stays scoped to {selectedModule?.fileName ??
                  "the selected module"}.
              </Card.Description>
            </Card.Header>
            <Card.Content class="space-y-4">
              <form method="POST" action="?/editModule" class="space-y-4">
                <input
                  type="hidden"
                  name="experienceId"
                  value={selectedExperienceId}
                />
                <input type="hidden" name="moduleId" value={selectedModuleId} />
                <Textarea
                  bind:value={promptDraft}
                  name="prompt"
                  placeholder="Describe the next focused change for the selected capability."
                />
                <div class="flex flex-wrap gap-2">
                  {#each promptSuggestions as suggestion (suggestion)}
                    <Button
                      onclick={() => {
                        promptDraft = suggestion;
                      }}
                      size="xs"
                      type="button"
                      variant="outline"
                    >
                      {suggestion}
                    </Button>
                  {/each}
                </div>
                <div class="flex flex-wrap items-center gap-3">
                  <Button
                    disabled={data.openrouterStatus.state !== "valid"}
                    type="submit"
                  >
                    <WandSparklesIcon />
                    Edit module
                  </Button>
                  {#if data.openrouterStatus.state !== "valid"}
                    <p class="bench-text">
                      OpenCode is blocked until a valid OpenRouter key is
                      available.
                    </p>
                  {/if}
                </div>
              </form>
            </Card.Content>
          </Card.Root>

          <Card.Root>
            <Card.Header>
              <Card.Title>Custom controls</Card.Title>
              <Card.Description>
                Initial UI scaffold. Controls are capability-aware placeholders
                for the next implementation step.
              </Card.Description>
            </Card.Header>
            <Card.Content>
              {#if mockControls.length > 0}
                <div class="grid gap-4">
                  {#each mockControls as control (control.id)}
                    <div class="grid gap-2">
                      <div class="flex items-center justify-between gap-3">
                        <span class="bench-label">{control.label}</span>
                        {#if control.type === "slider"}
                          <span class="bench-text">
                            {control.value}
                            {#if control.unit}
                              {control.unit}
                            {/if}
                          </span>
                        {/if}
                      </div>
                      {#if control.type === "slider"}
                        <Slider
                          max={control.max}
                          min={control.min}
                          step={control.step}
                          type="single"
                          value={control.value}
                        />
                      {:else if control.type === "boolean"}
                        <div
                          class="flex items-center justify-between rounded-md border px-3 py-2"
                        >
                          <p class="bench-text">Toggle placeholder</p>
                          <Switch checked={control.value} />
                        </div>
                      {:else}
                        <div
                          class="flex items-center gap-3 rounded-md border px-3 py-2"
                        >
                          <input
                            aria-label={control.label}
                            class="h-10 w-12 rounded border bg-transparent"
                            type="color"
                            value={control.value}
                          />
                          <span class="bench-mono text-sm">{control.value}</span
                          >
                        </div>
                      {/if}
                    </div>
                  {/each}
                </div>
              {:else}
                <p class="bench-text">
                  This capability does not expose mock controls yet. The final
                  implementation will derive them from declarative builder
                  metadata.
                </p>
              {/if}
            </Card.Content>
          </Card.Root>

          <div class="grid gap-4 lg:grid-cols-2">
            <Card.Root class="min-h-56">
              <Card.Header>
                <div class="bench-surface-header">
                  <LogsIcon class="bench-surface-icon" />
                  <div class="bench-surface-copy">
                    <Card.Title>OpenCode log</Card.Title>
                    <Card.Description>
                      Placeholder for live streaming. Latest response is shown
                      here temporarily.
                    </Card.Description>
                  </div>
                </div>
              </Card.Header>
              <Card.Content class="h-[calc(100%-5.5rem)]">
                <ScrollArea class="h-full rounded-md border bg-muted/40 p-3">
                  {#if latestResponse}
                    <output class="bench-response">{latestResponse}</output>
                  {:else}
                    <p class="bench-text">
                      No live stream yet. This panel will host incremental
                      OpenCode logs in a later step.
                    </p>
                  {/if}
                </ScrollArea>
              </Card.Content>
            </Card.Root>

            <Card.Root class="min-h-56">
              <Card.Header>
                <div class="bench-surface-header">
                  <GitBranchPlusIcon class="bench-surface-icon" />
                  <div class="bench-surface-copy">
                    <Card.Title>Versioning</Card.Title>
                    <Card.Description>
                      Placeholder for git tree and checkpoints. Backend model
                      still deferred.
                    </Card.Description>
                  </div>
                </div>
              </Card.Header>
              <Card.Content class="space-y-3">
                <p class="bench-text">
                  TODO: introduce per-experience checkpoints before exposing
                  rollback, diffs, or tree navigation.
                </p>
                {#if form?.responseModelID}
                  <p class="bench-text">
                    Model {form.responseModelID}
                    {#if form?.responseCost != null}
                      · Cost ${form.responseCost.toFixed(4)}
                    {/if}
                  </p>
                {/if}
                {#if form?.changedFiles?.length}
                  <ul class="bench-text list-disc space-y-1 pl-5">
                    {#each form.changedFiles as file (file)}
                      <li>{file}</li>
                    {/each}
                  </ul>
                {/if}
              </Card.Content>
            </Card.Root>
          </div>
        </div>
      </Tabs.Content>

      <Tabs.Content class="m-0 h-full p-4" value="code">
        <Card.Root class="h-full">
          <Card.Header class="border-b">
            <div class="flex items-center justify-between gap-3">
              <div>
                <Card.Title
                  >{selectedModule?.fileName ?? "module.ts"}</Card.Title
                >
                <Card.Description>
                  Read-only scaffold for the future embedded editor.
                </Card.Description>
              </div>
              <span class="bench-mono text-xs text-muted-foreground">UTF-8</span
              >
            </div>
          </Card.Header>
          <Card.Content class="h-[calc(100%-5.75rem)] p-0">
            <ScrollArea class="h-full">
              <pre
                class="bench-mono min-h-full bg-muted/30 p-4 text-sm leading-7">
<code>{codePreview}</code>
							</pre>
            </ScrollArea>
          </Card.Content>
        </Card.Root>
      </Tabs.Content>
    </Tabs.Root>
  </Card.Content>
</Card.Root>
