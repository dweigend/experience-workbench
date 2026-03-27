<script lang="ts">
import RotateCcwIcon from "@lucide/svelte/icons/rotate-ccw";
import SaveIcon from "@lucide/svelte/icons/save";
import TriangleAlertIcon from "@lucide/svelte/icons/triangle-alert";
import CodeEditor from "$lib/components/code-editor/code-editor.svelte";
import { Badge } from "$lib/components/ui/badge";
import { Button } from "$lib/components/ui/button";
import type {
	BuilderPageData,
	BuilderPageForm,
	BuilderSelectedModuleSource,
} from "./builder.types";

let {
	data,
	form,
}: {
	data: BuilderPageData;
	form: BuilderPageForm | null | undefined;
} = $props();

const selectedModuleSource = $derived(data.selectedModuleSource);
const moduleSelectionToken = $derived(
	`${data.selectedExperienceId}:${data.selectedModuleId}:${selectedModuleSource?.revision ?? "none"}`,
);
const matchingFormFeedback = $derived(
	form?.selectedExperienceId === data.selectedExperienceId &&
		form?.selectedModuleId === data.selectedModuleId
		? form
		: null,
);

let draftContent = $state("");
let baseRevision = $state("");
let lastSelectionToken = $state("");

const dirty = $derived(draftContent !== (selectedModuleSource?.content ?? ""));
const saveMessage = $derived(matchingFormFeedback?.moduleSourceMessage ?? "");
const saveError = $derived(
	matchingFormFeedback?.moduleSourceError ?? data.selectedModuleSourceError ?? "",
);

$effect(() => {
	if (moduleSelectionToken === lastSelectionToken) return;

	draftContent = getInitialDraft(selectedModuleSource, form);
	baseRevision = selectedModuleSource?.revision ?? "";
	lastSelectionToken = moduleSelectionToken;
});

function discardChanges() {
	draftContent = selectedModuleSource?.content ?? "";
}

function getInitialDraft(
	source: BuilderSelectedModuleSource | null,
	actionData: BuilderPageForm | null | undefined,
): string {
	if (
		actionData?.selectedExperienceId === data.selectedExperienceId &&
		actionData?.selectedModuleId === data.selectedModuleId &&
		typeof actionData.moduleSourceDraft === "string"
	) {
		return actionData.moduleSourceDraft;
	}

	return source?.content ?? "";
}
</script>

<section class="bench-builder-surface bench-builder-code">
  <div class="bench-builder-code__header">
    <div class="bench-builder-code__meta">
      <div class="bench-builder-code__copy">
        <span class="bench-builder-code__title">
          {data.selectedModule?.title ?? "Code"}
        </span>
        <span class="bench-builder-code__file">
          {selectedModuleSource?.fileName ?? "No module file available"}
        </span>
      </div>
      <span class="bench-builder-code__encoding">UTF-8 · TypeScript</span>
    </div>

    <Badge variant={dirty ? "warning" : "secondary"}>
      {dirty ? "Unsaved changes" : "Saved"}
    </Badge>
  </div>

  {#if saveError}
    <p class="bench-builder-code__feedback bench-builder-code__feedback--error">
      <TriangleAlertIcon />
      {saveError}
    </p>
  {:else if saveMessage}
    <p
      class="bench-builder-code__feedback bench-builder-code__feedback--success"
    >
      {saveMessage}
    </p>
  {/if}

  {#if selectedModuleSource}
    <form
      method="POST"
      action="?/saveModuleSource"
      class="bench-builder-code__form"
    >
      <input
        type="hidden"
        name="experienceId"
        value={data.selectedExperienceId}
      />
      <input type="hidden" name="moduleId" value={data.selectedModuleId} />
      <input type="hidden" name="baseRevision" value={baseRevision} />
      <input type="hidden" name="content" value={draftContent} />

      <div class="bench-builder-code__surface">
        <CodeEditor
          ariaLabel={`${selectedModuleSource.fileName} source`}
          language="typescript"
          value={draftContent}
          onValueChange={(value) => {
            draftContent = value;
          }}
        />
      </div>

      <div class="bench-builder-code__actions">
        <Button disabled={!dirty} type="submit">
          <SaveIcon />
          Save
        </Button>
        <Button
          disabled={!dirty}
          onclick={discardChanges}
          type="button"
          variant="outline"
        >
          <RotateCcwIcon />
          Discard
        </Button>
      </div>
    </form>
  {:else}
    <div class="bench-builder-code__empty">
      No module source is available for the current selection.
    </div>
  {/if}
</section>
