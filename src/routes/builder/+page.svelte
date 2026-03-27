<script lang="ts">
  import BuilderAgentPanel from "$lib/components/builder/builder-agent-panel.svelte";
  import BuilderCapabilityRail from "$lib/components/builder/builder-capability-rail.svelte";
  import BuilderCreateExperienceCard from "$lib/components/builder/builder-create-experience-card.svelte";
  import BuilderHeader from "$lib/components/builder/builder-header.svelte";
  import BuilderPreviewPane from "$lib/components/builder/builder-preview-pane.svelte";
  import BuilderStatusGrid from "$lib/components/builder/builder-status-grid.svelte";
  import * as Resizable from "$lib/components/ui/resizable";
  import type { PageProps } from "./$types";

  let { data, form }: PageProps = $props();

  let selectedExperienceId = $state("");
  let selectedModuleId = $state("");
  let lastServerSelection = $state("");

  const selectedExperience = $derived(
    data.experiences.find(
      (experience) => experience.id === selectedExperienceId,
    ),
  );

  const selectedModule = $derived(
    selectedExperience?.modules.find(
      (module) => module.id === selectedModuleId,
    ),
  );

  $effect(() => {
    const nextExperienceId =
      form?.selectedExperienceId ?? data.selectedExperienceId;
    const nextModuleId = form?.selectedModuleId ?? data.selectedModuleId;
    const selectionToken = `${nextExperienceId}:${nextModuleId}`;

    if (selectionToken !== lastServerSelection) {
      selectedExperienceId = nextExperienceId;
      selectedModuleId = nextModuleId;
      lastServerSelection = selectionToken;
    }

    const fallbackModuleId = selectedExperience?.modules[0]?.id ?? "";

    if (
      !selectedExperience?.modules.some(
        (module) => module.id === selectedModuleId,
      )
    ) {
      selectedModuleId = fallbackModuleId;
    }
  });
</script>

<svelte:head>
  <title>Experience Builder</title>
</svelte:head>

<section class="bench-stack">
  <BuilderHeader {selectedExperienceId} />

  <BuilderStatusGrid {data} {selectedExperience} />

  <div class="bench-grid">
    <BuilderCreateExperienceCard {form} />
    <section class="bench-stack rounded-xl border bg-card p-4">
      <p class="bench-label">Workspace model</p>
      <p class="bench-text">
        Capability rail, agent panel, and live preview now share one builder
        workspace. Logging and versioning stay visible as explicit placeholders
        until the backend model is implemented.
      </p>
    </section>
  </div>

  <section class="rounded-xl border bg-card/40 p-2">
    <Resizable.PaneGroup class="min-h-[46rem]" direction="horizontal">
      <Resizable.Pane defaultSize={22} minSize={18}>
        <BuilderCapabilityRail
          {data}
          {form}
          bind:selectedExperienceId
          bind:selectedModuleId
          {selectedExperience}
        />
      </Resizable.Pane>
      <Resizable.Handle withHandle />
      <Resizable.Pane defaultSize={38} minSize={30}>
        <BuilderAgentPanel
          {data}
          {form}
          {selectedExperienceId}
          {selectedModuleId}
          {selectedModule}
        />
      </Resizable.Pane>
      <Resizable.Handle withHandle />
      <Resizable.Pane defaultSize={40} minSize={28}>
        <BuilderPreviewPane {selectedExperienceId} />
      </Resizable.Pane>
    </Resizable.PaneGroup>
  </section>
</section>
