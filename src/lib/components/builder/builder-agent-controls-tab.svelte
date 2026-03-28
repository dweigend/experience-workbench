<script lang="ts">
  import WandSparklesIcon from "@lucide/svelte/icons/wand-sparkles";
  import PlayIcon from "@lucide/svelte/icons/play";
  import HammerIcon from "@lucide/svelte/icons/hammer";
  import RotateCcwIcon from "@lucide/svelte/icons/rotate-ccw";
  import { Badge } from "$lib/components/ui/badge";
  import { Button } from "$lib/components/ui/button";
  import { Label } from "$lib/components/ui/label";
  import { Separator } from "$lib/components/ui/separator";
  import { Textarea } from "$lib/components/ui/textarea";
  import BuilderSystemLog from "./builder-system-log.svelte";
  import type {
    BuilderLogEntry,
    BuilderPageData,
    BuilderPageForm,
    BuilderVersionEntry,
  } from "./builder.types";
  import BuilderVersionHistory from "./builder-version-history.svelte";

  let {
    data,
    form,
  }: {
    data: BuilderPageData;
    form: BuilderPageForm | null | undefined;
  } = $props();

  const moduleSelectionToken = $derived(
    `${data.selectedExperienceId}:${data.selectedModuleId}:${data.selectedModuleSource?.revision ?? "none"}`,
  );
  const matchingFormFeedback = $derived(
    form?.selectedExperienceId === data.selectedExperienceId &&
      form?.selectedModuleId === data.selectedModuleId
      ? form
      : null,
  );
  const lastRun = $derived(data.selectedBuilderLastRun);
  const formPrompt = $derived(matchingFormFeedback?.prompt ?? null);

  let promptText = $state("");
  let lastSelectionToken = $state("");
  let lastAppliedFormPrompt = $state<string | null>(null);

  $effect(() => {
    if (moduleSelectionToken === lastSelectionToken) return;

    promptText = matchingFormFeedback?.prompt ?? lastRun?.rawPrompt ?? "";
    lastSelectionToken = moduleSelectionToken;
    lastAppliedFormPrompt = matchingFormFeedback?.prompt ?? null;
  });

  $effect(() => {
    if (!formPrompt) return;
    if (formPrompt === lastAppliedFormPrompt) return;

    promptText = formPrompt;
    lastAppliedFormPrompt = formPrompt;
  });

  const builderMessage = $derived(matchingFormFeedback?.builderMessage ?? "");
  const builderError = $derived(matchingFormFeedback?.builderError ?? "");
  const validationBadge = $derived.by(() => {
    if (!lastRun) return { label: "No run yet", variant: "outline" as const };
    if (lastRun.mode === "rollback") {
      return { label: "Rolled back", variant: "secondary" as const };
    }
    return lastRun.validation.ok
      ? { label: "Validation passed", variant: "success" as const }
      : { label: "Needs review", variant: "warning" as const };
  });
  const workflowBadges = $derived([
    `Model ${data.defaultModelId}`,
    data.selectedBuilderSettings.validationMode === "check_and_build"
      ? "Check + Build"
      : "Check only",
    data.selectedBuilderSettings.autoCheckpoint
      ? "Auto checkpoint"
      : "Manual rollback only",
  ]);
  const systemLogEntries = $derived.by(() => {
    if (!lastRun) {
      return [
        {
          id: "idle",
          message: "Ready for the first builder run.",
          timestamp: "--:--:--",
        },
      ] satisfies BuilderLogEntry[];
    }

    const timestamp = lastRun.createdAt.slice(11, 19) || "--:--:--";

    return [
      {
        id: `${lastRun.createdAt}-mode`,
        message:
          lastRun.mode === "rollback"
            ? "rollback applied successfully."
            : `${lastRun.mode} run finished with status ${lastRun.status}.`,
        timestamp,
      },
      ...lastRun.validation.steps.map((step, index) => ({
        id: `${lastRun.createdAt}-${index}`,
        message: `${step.command} -> ${step.ok ? "ok" : "failed"}`,
        timestamp,
      })),
    ] satisfies BuilderLogEntry[];
  });
  const versionEntries = $derived.by(() => {
    if (data.selectedBuilderRestorePoints.length === 0) {
      return [
        {
          current: true,
          id: "no-checkpoints",
          label: "No restore point",
          summary: "Run the builder once to create a rollback target.",
        },
      ] satisfies BuilderVersionEntry[];
    }

    return data.selectedBuilderRestorePoints
      .slice(0, 8)
      .map((point, index) => ({
        current: index === 0,
        id: point.id,
        label: point.createdAt.slice(0, 16).replace("T", " "),
        summary: point.promptSummary,
      })) satisfies BuilderVersionEntry[];
  });
</script>

<div class="bench-builder-panel__body">
  <section class="bench-builder-surface bench-builder-section">
    <div class="bench-stack">
      <div class="bench-row">
        <div>
          <span class="bench-label">Builder V1</span>
          <p class="bench-text">
            Prompt improve, one-file edit, validation, fix, rollback.
          </p>
        </div>
        <Badge variant={validationBadge.variant}>{validationBadge.label}</Badge>
      </div>

      <div class="bench-row">
        {#each workflowBadges as badge (badge)}
          <Badge variant="outline">{badge}</Badge>
        {/each}
      </div>

      {#if builderMessage}
        <p class="bench-text bench-text--success">{builderMessage}</p>
      {/if}
      {#if builderError}
        <p class="bench-text bench-text--error">{builderError}</p>
      {/if}
    </div>

    <Separator />

    <form method="POST" class="bench-stack">
      <input
        type="hidden"
        name="experienceId"
        value={data.selectedExperienceId}
      />
      <input type="hidden" name="moduleId" value={data.selectedModuleId} />

      <div class="bench-stack">
        <Label for="builder-prompt">Prompt</Label>
        <Textarea
          id="builder-prompt"
          name="prompt"
          bind:value={promptText}
          placeholder="Describe the file-scoped change you want to make."
        />
      </div>

      <div class="bench-row">
        <Button
          formaction="?/improveBuilderPrompt"
          type="submit"
          variant="secondary"
        >
          <WandSparklesIcon />
          Improve
        </Button>
        <Button
          formaction="?/runBuilderPrompt"
          type="submit"
          disabled={!promptText.trim()}
        >
          <PlayIcon />
          Run
        </Button>
        <Button
          formaction="?/fixBuilderPrompt"
          type="submit"
          variant="outline"
          disabled={!lastRun}
        >
          <HammerIcon />
          Fix
        </Button>
        <Button
          formaction="?/rollbackBuilderPrompt"
          type="submit"
          variant="outline"
          disabled={data.selectedBuilderRestorePoints.length === 0}
        >
          <RotateCcwIcon />
          Rollback
        </Button>
      </div>
    </form>
  </section>

  <section class="bench-builder-surface bench-builder-section">
    <div class="bench-stack">
      <div class="bench-row">
        <div>
          <span class="bench-label">Last result</span>
          <p class="bench-text">
            {data.selectedModule?.fileName ?? "No file selected"}
          </p>
        </div>
        <Badge variant={validationBadge.variant}>{validationBadge.label}</Badge>
      </div>

      {#if lastRun}
        <div class="bench-stack">
          <p class="bench-text">
            Changed files: {lastRun.changedFiles.length > 0
              ? lastRun.changedFiles.join(", ")
              : "none"}
          </p>
          {#if lastRun.answer}
            <output class="bench-response">{lastRun.answer}</output>
          {/if}
          {#if !lastRun.validation.ok}
            <output class="bench-response">
              {lastRun.validation.steps
                .map((step) => `${step.command}\n${step.output}`.trim())
                .join("\n\n")}
            </output>
          {/if}
        </div>
      {:else}
        <p class="bench-text">
          No builder run has been executed for this module yet.
        </p>
      {/if}
    </div>
  </section>

  <div class="bench-builder-panel__footer-grid">
    <BuilderSystemLog entries={systemLogEntries} />
    <BuilderVersionHistory entries={versionEntries} />
  </div>
</div>
