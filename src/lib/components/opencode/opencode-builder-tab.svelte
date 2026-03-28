<script lang="ts">
import WrenchIcon from "@lucide/svelte/icons/wrench";
import { untrack } from "svelte";
import { Badge } from "$lib/components/ui/badge";
import { Button } from "$lib/components/ui/button";
import { Input } from "$lib/components/ui/input";
import { Label } from "$lib/components/ui/label";
import * as Select from "$lib/components/ui/select";
import { Switch } from "$lib/components/ui/switch";
import { Textarea } from "$lib/components/ui/textarea";
import type { ActionData, PageData } from "../../../routes/opencode/$types";
import OpencodeSurface from "./opencode-surface.svelte";

interface Props {
	initialBuilder: PageData["dashboard"]["settings"]["builder"];
	initialModelId: string;
	models: PageData["dashboard"]["models"];
	form: ActionData;
}

let { initialBuilder, initialModelId, models, form }: Props = $props();

function createBuilderDraft(builder: Props["initialBuilder"], modelId: string) {
	return {
		autoCheckpoint: builder.autoCheckpoint,
		extraReferenceFiles: builder.extraReferenceFiles.join("\n"),
		modelId,
		validationMode: builder.validationMode,
	};
}

let draft = $state(untrack(() => createBuilderDraft(initialBuilder, initialModelId)));
const selectedModel = $derived(models.find((model) => model.id === draft.modelId) ?? models[0]);
const validationOptions = [
	{ label: "Check", value: "check" },
	{ label: "Check + Build", value: "check_and_build" },
] as const;
</script>

<OpencodeSurface
	title="Builder defaults"
	description="KISS settings for the first prompt-improve -> edit -> validate -> rollback loop."
>
	{#snippet icon()}
		<WrenchIcon />
	{/snippet}

	<form method="POST" action="?/saveBuilderSettings" class="bench-stack">
		<input type="hidden" name="autoCheckpoint" value={String(draft.autoCheckpoint)} />

		<div class="bench-grid">
			<div class="bench-stack">
				<Label for="builder-model">Builder model</Label>
				<Select.Root type="single" bind:value={draft.modelId}>
					<Select.Trigger id="builder-model" class="bench-select-trigger">
						{selectedModel.label}
					</Select.Trigger>
					<Select.Content>
						{#each models as model (model.id)}
							<Select.Item value={model.id} label={`${model.label} ${model.id}`}>
								<div class="bench-stack">
									<span>{model.label}</span>
									<span class="bench-text bench-mono">{model.id}</span>
								</div>
							</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
				<input type="hidden" name="modelId" value={draft.modelId} />
			</div>

			<div class="bench-stack">
				<Label for="builder-validation">Validation</Label>
				<Select.Root type="single" bind:value={draft.validationMode}>
					<Select.Trigger id="builder-validation" class="bench-select-trigger">
						{validationOptions.find((option) => option.value === draft.validationMode)?.label ??
							"Check"}
					</Select.Trigger>
					<Select.Content>
						{#each validationOptions as option (option.value)}
							<Select.Item value={option.value} label={option.label}>
								{option.label}
							</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
				<input type="hidden" name="validationMode" value={draft.validationMode} />
			</div>
		</div>

		<div class="bench-row">
			<div>
				<Label for="builder-checkpoint">Auto checkpoint</Label>
				<p class="bench-text">
					Create a restore point before each builder edit run.
				</p>
			</div>
			<Switch id="builder-checkpoint" bind:checked={draft.autoCheckpoint} />
		</div>

		<div class="bench-stack">
			<Label for="builder-reference-files">Extra reference files</Label>
			<Textarea
				id="builder-reference-files"
				name="extraReferenceFiles"
				bind:value={draft.extraReferenceFiles}
				placeholder={"world.ts\nenvironment.ts"}
			/>
			<p class="bench-text">
				One top-level experience file per line. `README.md`, `manifest.ts`, and
				`parameters.ts` are included automatically when available.
			</p>
		</div>

		<div class="bench-row">
			<Button type="submit">Save builder settings</Button>
			<Badge variant="outline">{selectedModel.id}</Badge>
		</div>

		{#if form?.builderMessage}
			<p class="bench-text bench-text--success">{form.builderMessage}</p>
		{/if}
		{#if form?.builderError}
			<p class="bench-text bench-text--error">{form.builderError}</p>
		{/if}
	</form>
</OpencodeSurface>
