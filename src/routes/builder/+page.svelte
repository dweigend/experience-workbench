<script lang="ts">
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import BuilderAgentPanel from "$lib/components/builder/builder-agent-panel.svelte";
  import BuilderCapabilityRail from "$lib/components/builder/builder-capability-rail.svelte";
  import BuilderPreviewPane from "$lib/components/builder/builder-preview-pane.svelte";
  import BuilderSideRail from "$lib/components/builder/builder-side-rail.svelte";
  import { Button } from "$lib/components/ui/button";
  import * as Resizable from "$lib/components/ui/resizable";
  import type { PageProps } from "./$types";

  let { data, form }: PageProps = $props();
  // Collapse replaces the resizable split with a fixed slim rail so the preview gets the freed space.
  let agentPanelCollapsed = $state(false);
</script>

<svelte:head>
  <title>Experience Builder</title>
</svelte:head>

<section class="bench-stack">
  <div class="bench-builder-workspace">
    <div class="bench-builder-workspace__rail">
      <BuilderCapabilityRail
        advancedModules={data.selectedExperience?.advancedModules ?? []}
        experiences={data.experiences}
        experienceId={data.selectedExperienceId}
        primaryModules={data.selectedExperience?.primaryModules ?? []}
        secondaryModules={data.selectedExperience?.secondaryModules ?? []}
        selectedExperienceId={data.selectedExperienceId}
        selectedModuleId={data.selectedModuleId}
      />
    </div>

    {#if agentPanelCollapsed}
      <!-- Compact mode mirrors the capability rail width and leaves the center surface empty on purpose. -->
      <div class="bench-builder-workspace__panel-compact">
        <BuilderSideRail>
          <Button
            aria-label="Expand builder panel"
            aria-pressed={agentPanelCollapsed}
            class="rounded-xl"
            onclick={() => {
              agentPanelCollapsed = false;
            }}
            size="icon-lg"
            type="button"
            variant="outline"
          >
            <ChevronRightIcon />
          </Button>
        </BuilderSideRail>
      </div>

      <div class="bench-builder-workspace__preview">
        <BuilderPreviewPane
          experienceId={data.selectedExperienceId}
          experienceName={data.selectedExperience?.name ?? "Preview"}
          previewAvailable={data.selectedExperiencePreviewAvailable}
          versionToken={data.selectedModuleSource?.revision ?? "preview"}
        />
      </div>
    {:else}
      <!-- Expanded mode keeps the existing resizable builder/preview split. -->
      <Resizable.PaneGroup
        class="bench-builder-workspace__panes"
        direction="horizontal"
      >
        <Resizable.Pane defaultSize={42} minSize={24}>
          <div class="bench-builder-workspace__panel">
            <BuilderAgentPanel
              {data}
              {form}
              onToggleCollapse={() => {
                agentPanelCollapsed = true;
              }}
            />
          </div>
        </Resizable.Pane>
        <Resizable.Handle class="bg-transparent" />
        <Resizable.Pane defaultSize={58} minSize={32}>
          <BuilderPreviewPane
            experienceId={data.selectedExperienceId}
            experienceName={data.selectedExperience?.name ?? "Preview"}
            previewAvailable={data.selectedExperiencePreviewAvailable}
            versionToken={data.selectedModuleSource?.revision ?? "preview"}
          />
        </Resizable.Pane>
      </Resizable.PaneGroup>
    {/if}
  </div>
</section>
