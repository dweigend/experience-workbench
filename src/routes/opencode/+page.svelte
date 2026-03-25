<script lang="ts">
/**
 * OpenCode workspace for prompt-driven file edits.
 * Lets the user pick an experience, choose one file, and submit an edit prompt.
 */
import { Button } from "$lib/components/ui/button";
import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
import { Input } from "$lib/components/ui/input";
import type { ActionData, PageData } from "./$types";

/** Current page data and last submitted form state from the server. */
let props: { data: PageData; form: ActionData } = $props();

/** Local UI state for the current dropdown selection. */
let selectedExperienceId = $state("");
let selectedFileName = $state("");
let lastServerSelection = $state("");

/** Resolved experience object for the selected experience id. */
const selectedExperience = $derived(
	props.data.experiences.find((experience) => experience.id === selectedExperienceId),
);

/**
 * Sync client-side dropdown state with the latest server response
 * and fall back to the first available file when needed.
 */
$effect(() => {
	const nextExperienceId = props.form?.selectedExperienceId ?? props.data.selectedExperienceId;
	const nextFileName = props.form?.selectedFileName ?? props.data.selectedFileName;
	const selectionToken = `${nextExperienceId}:${nextFileName}`;

	if (selectionToken !== lastServerSelection) {
		selectedExperienceId = nextExperienceId;
		selectedFileName = nextFileName;
		lastServerSelection = selectionToken;
	}

	const fallbackFile = selectedExperience?.files[0] ?? "";

	if (!selectedExperience?.files.includes(selectedFileName)) {
		selectedFileName = fallbackFile;
	}
});
</script>

<svelte:head>
	<title>OpenCode</title>
</svelte:head>

<!-- Page shell -->
<main class="bench-page bench-page--workspace">
	<!-- Intro -->
	<header class="bench-page__header">
		<h1 class="bench-page__title">OpenCode</h1>
		<p class="bench-page__subtitle">
			Select an experience file and edit it with a prompt.
		</p>
	</header>

	<!-- File selection controls -->
	<section class="bench-controls">
		<div class="bench-field">
			<span class="bench-field__label">Experience</span>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button
							{...props}
							class="bench-select-trigger"
							type="button"
							variant="outline"
						>
							{selectedExperience?.name ?? "Select experience"}
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="start">
					<DropdownMenu.RadioGroup bind:value={selectedExperienceId}>
						{#each props.data.experiences as experience (experience.id)}
							<DropdownMenu.RadioItem value={experience.id}>
								{experience.name}
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>

		<div class="bench-field">
			<span class="bench-field__label">File</span>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button
							{...props}
							class="bench-select-trigger"
							type="button"
							variant="outline"
						>
							{selectedFileName || "Select file"}
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="start">
					<DropdownMenu.RadioGroup bind:value={selectedFileName}>
						{#each selectedExperience?.files ?? [] as fileName (fileName)}
							<DropdownMenu.RadioItem value={fileName}>
								{fileName}
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>
	</section>

	<!-- Prompt form -->
	<form
		method="POST"
		action="?/editFile"
		class="bench-panel bench-form bench-editor"
	>
		<input type="hidden" name="experienceId" value={selectedExperienceId} />
		<input type="hidden" name="fileName" value={selectedFileName} />
		<Input
			class="bench-input"
			name="prompt"
			placeholder="Prompt für die ausgewählte Datei"
			value={props.form?.prompt ?? ""}
		/>
		<Button class="bench-action" type="submit">Edit file</Button>
	</form>

	<!-- Server response -->
	<section class="bench-panel bench-response">
		<h2 class="bench-panel__title">Antwort</h2>
		<output class="bench-response__body">
			{props.form?.answer ?? props.form?.error ?? ""}
		</output>

		{#if props.form?.changedFiles?.length}
			<ul class="bench-response__list">
				{#each props.form.changedFiles as file (file)}
					<li>{file}</li>
				{/each}
			</ul>
		{/if}
	</section>
</main>
