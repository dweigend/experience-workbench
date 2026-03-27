<script lang="ts">
  import ExperienceBuilderCreateExperienceCard from "./experience-builder/experience-builder-create-experience-card.svelte";
  import ExperienceBuilderHeader from "./experience-builder/experience-builder-header.svelte";
  import ExperienceBuilderLatestResponseCard from "./experience-builder/experience-builder-latest-response-card.svelte";
  import ExperienceBuilderModulePromptCard from "./experience-builder/experience-builder-module-prompt-card.svelte";
  import ExperienceBuilderStatusGrid from "./experience-builder/experience-builder-status-grid.svelte";
  import ExperienceBuilderWorkspaceTargetCard from "./experience-builder/experience-builder-workspace-target-card.svelte";
  import type {
    ExperienceBuilderData,
    ExperienceBuilderForm,
  } from "./experience-builder/experience-builder.types";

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
    <ExperienceBuilderWorkspaceTargetCard
      {data}
      {form}
      bind:selectedExperienceId
      bind:selectedModuleId
      {selectedExperience}
      {selectedModule}
    />
  </div>

  <ExperienceBuilderModulePromptCard
    {data}
    {form}
    {selectedExperienceId}
    {selectedModuleId}
  />

  <ExperienceBuilderLatestResponseCard {form} />
</section>
