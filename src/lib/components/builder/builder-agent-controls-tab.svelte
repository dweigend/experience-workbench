<script lang="ts">
import { enhance } from "$app/forms";
import { invalidateAll } from "$app/navigation";
import type { SubmitFunction } from "@sveltejs/kit";
import WandSparklesIcon from "@lucide/svelte/icons/wand-sparkles";
import PlayIcon from "@lucide/svelte/icons/play";
import HammerIcon from "@lucide/svelte/icons/hammer";
import RotateCcwIcon from "@lucide/svelte/icons/rotate-ccw";
import { Badge } from "$lib/components/ui/badge";
import { Button } from "$lib/components/ui/button";
import { Label } from "$lib/components/ui/label";
import { ScrollArea } from "$lib/components/ui/scroll-area";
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
const selectedModuleDefinition = $derived(data.selectedModuleDefinition);
const selectedModuleParameters = $derived(data.selectedModuleParameters);
const selectedModuleReferenceFiles = $derived(selectedModuleDefinition?.referenceFileNames ?? []);
const selectedModulePromptHints = $derived(selectedModuleDefinition?.promptHints ?? []);
const lastRun = $derived(data.selectedBuilderLastRun);
const formPrompt = $derived(matchingFormFeedback?.prompt ?? null);

let promptText = $state("");
let lastSelectionToken = $state("");
let lastAppliedFormPrompt = $state<string | null>(null);
let isSubmitting = $state(false);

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
const runIsActive = $derived(isSubmitting);
const moduleReadinessBadge = $derived.by(() => {
	if (!selectedModuleDefinition) {
		return { label: "No file", variant: "outline" as const };
	}

	if (selectedModuleDefinition.railGroup === "advanced") {
		return { label: "Advanced", variant: "secondary" as const };
	}

	if (selectedModuleDefinition.railGroup === "secondary") {
		return { label: "Optional", variant: "outline" as const };
	}

	return { label: "Primary", variant: "success" as const };
});
const validationBadge = $derived.by(() => {
	if (!lastRun) return { label: "No run yet", variant: "outline" as const };
	if (lastRun.status === "running") {
		return { label: "Legacy run", variant: "warning" as const };
	}
	if (lastRun.status === "aborted") {
		return { label: "Aborted", variant: "danger" as const };
	}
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
	data.selectedBuilderSettings.autoCheckpoint ? "Auto checkpoint" : "Manual rollback only",
	selectedModuleParameters.length > 0
		? `${selectedModuleParameters.length} parameters`
		: "No direct parameters",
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
				lastRun.status === "running"
					? "previous async run did not finalize."
					: lastRun.mode === "rollback"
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

	return data.selectedBuilderRestorePoints.slice(0, 8).map((point, index) => ({
		current: index === 0,
		id: point.id,
		label: point.createdAt.slice(0, 16).replace("T", " "),
		summary: point.promptSummary,
	})) satisfies BuilderVersionEntry[];
});

const promptPlaceholder = $derived.by(() => {
	if (!selectedModuleDefinition) {
		return "Describe the change you want to make.";
	}

	const firstHint = selectedModulePromptHints[0];

	return firstHint
		? `Describe the change you want in ${selectedModuleDefinition.fileName}. ${firstHint}`
		: `Describe the change you want in ${selectedModuleDefinition.fileName}.`;
});

function formatParameterValue(value: number | boolean | string): string {
	if (typeof value === "number") {
		return Number.isInteger(value) ? String(value) : value.toFixed(3);
	}

	if (typeof value === "boolean") {
		return value ? "On" : "Off";
	}

	return value;
}

function shouldInvalidateBuilderData(formAction: string): boolean {
	return (
		formAction === "?/runBuilderPrompt" ||
		formAction === "?/fixBuilderPrompt" ||
		formAction === "?/rollbackBuilderPrompt"
	);
}

const enhanceBuilderForm: SubmitFunction = ({ cancel, submitter }) => {
	if (isSubmitting) {
		cancel();
		return;
	}

	const formAction = submitter?.getAttribute("formaction") ?? "";
	isSubmitting = true;

	return async ({ result, update }) => {
		try {
			await update({
				invalidateAll: false,
				reset: false,
			});

			if (result.type === "success" && shouldInvalidateBuilderData(formAction)) {
				await invalidateAll();
			}
		} finally {
			isSubmitting = false;
		}
	};
};
</script>

<div class="bench-builder-panel__body">
  <section class="bench-builder-surface bench-builder-section">
    <div class="bench-stack">
      <div class="bench-row">
        <div>
          <span class="bench-label">
            {data.selectedModule?.title ?? "Builder file"}
          </span>
          <p class="bench-text">
            {selectedModuleDefinition?.description ??
              "Prompt improve, one-file edit, validation, fix, rollback."}
          </p>
        </div>
        <div class="bench-row">
          <Badge variant={moduleReadinessBadge.variant}>
            {moduleReadinessBadge.label}
          </Badge>
          <Badge variant={validationBadge.variant}
            >{validationBadge.label}</Badge
          >
        </div>
      </div>

      <div class="bench-row">
        {#each workflowBadges as badge (badge)}
          <Badge variant="outline">{badge}</Badge>
        {/each}
      </div>

      {#if selectedModulePromptHints.length > 0}
        <div class="bench-builder-hint-list">
          {#each selectedModulePromptHints as hint (hint)}
            <p class="bench-text">{hint}</p>
          {/each}
        </div>
      {/if}

      {#if builderMessage}
        <p class="bench-text bench-text--success">{builderMessage}</p>
      {/if}
      {#if builderError}
        <p class="bench-text bench-text--error">{builderError}</p>
      {/if}
    </div>

    <Separator />

    <form method="POST" class="bench-stack" use:enhance={enhanceBuilderForm}>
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
          placeholder={promptPlaceholder}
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
          disabled={!promptText.trim() || runIsActive}
        >
          <PlayIcon />
          Run
        </Button>
        <Button
          formaction="?/fixBuilderPrompt"
          type="submit"
          variant="outline"
          disabled={!lastRun || runIsActive}
        >
          <HammerIcon />
          Fix
        </Button>
        <Button
          formaction="?/rollbackBuilderPrompt"
          type="submit"
          variant="outline"
          disabled={data.selectedBuilderRestorePoints.length === 0 ||
            runIsActive}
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
          <span class="bench-label">File fit</span>
          <p class="bench-text">
            {data.selectedModule?.fileName ?? "No file selected"}
          </p>
        </div>
        <Badge variant="outline">
          {selectedModuleReferenceFiles.length} references
        </Badge>
      </div>

      {#if selectedModuleParameters.length > 0}
        <div class="bench-builder-parameter-list">
          {#each selectedModuleParameters as parameter (parameter.id)}
            <article class="bench-builder-parameter-card">
              <div class="bench-row">
                <div>
                  <p class="bench-label">{parameter.label}</p>
                  <p class="bench-text bench-mono">{parameter.id}</p>
                </div>
                <Badge variant="outline">{parameter.type ?? "number"}</Badge>
              </div>

              <p class="bench-text">
                Default {formatParameterValue(parameter.default)}
                {#if parameter.unit}
                  · Unit {parameter.unit}
                {/if}
              </p>

              {#if parameter.type === "color"}
                <p class="bench-text">
                  This file exposes a color parameter. Prompt changes should
                  keep the color ownership inside {data.selectedModule
                    ?.fileName}.
                </p>
              {:else if parameter.type === "boolean"}
                <p class="bench-text">
                  Toggle parameter with default {formatParameterValue(
                    parameter.default,
                  )}.
                </p>
              {:else}
                <p class="bench-text">
                  Range {parameter.min} to {parameter.max} in steps of {parameter.step}.
                </p>
              {/if}
            </article>
          {/each}
        </div>
      {:else}
        <p class="bench-text">
          {selectedModuleDefinition?.controlsEmptyState ??
            "No direct parameters are available for this file yet."}
        </p>
      {/if}
    </div>
  </section>

  <section class="bench-builder-surface bench-builder-section">
    <div class="bench-stack">
      <div class="bench-row">
        <div>
          <span class="bench-label">OpenCode context</span>
          <p class="bench-text">
            The agent may edit only {data.selectedModule?.fileName ??
              "the selected file"}.
          </p>
        </div>
        <Badge variant="outline">File scoped</Badge>
      </div>

      <div class="bench-builder-reference-list">
        {#each selectedModuleReferenceFiles as fileName (fileName)}
          <Badge variant="outline">{fileName}</Badge>
        {/each}
      </div>

      <ScrollArea class="bench-builder-context__scroll">
        <div class="bench-builder-context__viewport">
          {#if lastRun}
            <div class="bench-builder-context__list">
              <div class="bench-builder-context__item">
                <span class="bench-label">Changed files</span>
                <p class="bench-text">
                  {lastRun.changedFiles.length > 0
                    ? lastRun.changedFiles.join(", ")
                    : "none"}
                </p>
              </div>
              <div class="bench-builder-context__item">
                <span class="bench-label">Run status</span>
                <p class="bench-text">{validationBadge.label}</p>
              </div>
            </div>
          {:else}
            <p class="bench-text">
              No builder run has been executed for this file yet.
            </p>
          {/if}
        </div>
      </ScrollArea>
    </div>
  </section>

  <div class="bench-builder-panel__footer-grid">
    <BuilderSystemLog entries={systemLogEntries} />
    <BuilderVersionHistory entries={versionEntries} />
  </div>
</div>
