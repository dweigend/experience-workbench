<script lang="ts">
  import ExperienceBuilderAgentPanel from "./experience-builder/experience-builder-agent-panel.svelte";
  import ExperienceBuilderCapabilityRail from "./experience-builder/experience-builder-capability-rail.svelte";
  import ExperienceBuilderCreateExperienceCard from "./experience-builder/experience-builder-create-experience-card.svelte";
  import ExperienceBuilderHeader from "./experience-builder/experience-builder-header.svelte";
  import ExperienceBuilderPreviewPane from "./experience-builder/experience-builder-preview-pane.svelte";
  import ExperienceBuilderStatusGrid from "./experience-builder/experience-builder-status-grid.svelte";
  import type {
    ExperienceBuilderData,
    ExperienceBuilderForm,
  } from "./experience-builder/experience-builder.types";
  import * as Resizable from "$lib/components/ui/resizable";

  interface Props {
    data: ExperienceBuilderData;
    form: ExperienceBuilderForm;
  }

  let { data, form }: Props = $props();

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

<section class="bench-stack">
  <ExperienceBuilderHeader {selectedExperienceId} />

  <ExperienceBuilderStatusGrid {data} {selectedExperience} />

  <div class="bench-grid">
    <ExperienceBuilderCreateExperienceCard {form} />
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
        <ExperienceBuilderCapabilityRail
          {data}
          {form}
          bind:selectedExperienceId
          bind:selectedModuleId
          {selectedExperience}
        />
      </Resizable.Pane>
      <Resizable.Handle withHandle />
      <Resizable.Pane defaultSize={38} minSize={30}>
        <ExperienceBuilderAgentPanel
          {data}
          {form}
          {selectedExperienceId}
          {selectedModuleId}
          {selectedModule}
        />
      </Resizable.Pane>
      <Resizable.Handle withHandle />
      <Resizable.Pane defaultSize={40} minSize={28}>
        <ExperienceBuilderPreviewPane {selectedExperienceId} />
      </Resizable.Pane>
    </Resizable.PaneGroup>
  </section>
</section>
