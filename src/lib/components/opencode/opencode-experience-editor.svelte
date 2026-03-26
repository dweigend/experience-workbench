<script lang="ts">
import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";
import CompassIcon from "@lucide/svelte/icons/compass";
import FileCogIcon from "@lucide/svelte/icons/file-cog";
import WandSparklesIcon from "@lucide/svelte/icons/wand-sparkles";
import { Button } from "$lib/components/ui/button";
import * as Card from "$lib/components/ui/card";
import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
import { Textarea } from "$lib/components/ui/textarea";
import type { ActionData, PageData } from "../../../routes/opencode/experience/$types";

let { data, form }: { data: PageData; form: ActionData } = $props();

let selectedExperienceId = $state("");
let selectedFileName = $state("");
let lastServerSelection = $state("");

const selectedExperience = $derived(
	data.experiences.find((experience) => experience.id === selectedExperienceId),
);

$effect(() => {
	const nextExperienceId = form?.selectedExperienceId ?? data.selectedExperienceId;
	const nextFileName = form?.selectedFileName ?? data.selectedFileName;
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

<section class="opencode-editor">
	<header class="opencode-editor__hero">
		<div class="opencode-editor__copy">
			<p class="opencode-editor__eyebrow">Experience Editor</p>
			<h2 class="opencode-editor__title">Prompt-driven file edits</h2>
			<p class="opencode-editor__subtitle">
				Der Datei-Editor lebt jetzt getrennt vom Settings-Dashboard, damit Provider- und
				Modellkonfiguration nicht in derselben Ansicht untergehen.
			</p>
		</div>
		<Button href="/opencode" variant="outline">
			<ArrowLeftIcon />
			Back to settings
		</Button>
	</header>

	<div class="opencode-editor__status-grid">
		<Card.Root class="opencode-editor__status-card" size="sm">
			<Card.Header>
				<Card.Description>Runtime</Card.Description>
				<Card.Title>
					{data.opencodeStatus.ready ? "Ready" : "Unavailable"}
				</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="opencode-editor__meta">
					{#if data.opencodeStatus.ready}
						{data.opencodeStatus.url} · {data.opencodeStatus.sessionCount} sessions
					{:else}
						{data.opencodeStatus.error}
					{/if}
				</p>
			</Card.Content>
		</Card.Root>

		<Card.Root class="opencode-editor__status-card" size="sm">
			<Card.Header>
				<Card.Description>Provider</Card.Description>
				<Card.Title>{data.openrouterStatus.state === "valid" ? "Connected" : "Blocked"}</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="opencode-editor__meta">{data.openrouterStatus.message}</p>
			</Card.Content>
		</Card.Root>

		<Card.Root class="opencode-editor__status-card" size="sm">
			<Card.Header>
				<Card.Description>Default model</Card.Description>
				<Card.Title>{data.defaultModelId}</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="opencode-editor__meta">
					Der Editor nutzt das im Settings-Dashboard gespeicherte OpenRouter-Modell.
				</p>
			</Card.Content>
		</Card.Root>
	</div>

	<div class="opencode-editor__grid">
		<Card.Root class="opencode-editor__card">
			<Card.Header class="opencode-editor__card-header">
				<div class="opencode-editor__card-heading">
					<CompassIcon />
					<div>
						<Card.Title>Workspace target</Card.Title>
						<Card.Description>
							Choose the experience and file that OpenCode is allowed to edit.
						</Card.Description>
					</div>
				</div>
			</Card.Header>
			<Card.Content class="opencode-editor__card-content">
				<div class="opencode-editor__controls">
					<div class="opencode-editor__field">
						<span class="opencode-editor__label">Experience</span>
						<DropdownMenu.Root>
							<DropdownMenu.Trigger>
								{#snippet child({ props })}
									<Button {...props} class="opencode-editor__trigger" type="button" variant="outline">
										{selectedExperience?.name ?? "Select experience"}
									</Button>
								{/snippet}
							</DropdownMenu.Trigger>
							<DropdownMenu.Content align="start">
								<DropdownMenu.RadioGroup bind:value={selectedExperienceId}>
									{#each data.experiences as experience (experience.id)}
										<DropdownMenu.RadioItem value={experience.id}>
											{experience.name}
										</DropdownMenu.RadioItem>
									{/each}
								</DropdownMenu.RadioGroup>
							</DropdownMenu.Content>
						</DropdownMenu.Root>
					</div>

					<div class="opencode-editor__field">
						<span class="opencode-editor__label">File</span>
						<DropdownMenu.Root>
							<DropdownMenu.Trigger>
								{#snippet child({ props })}
									<Button {...props} class="opencode-editor__trigger" type="button" variant="outline">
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
				</div>
			</Card.Content>
		</Card.Root>

		<Card.Root class="opencode-editor__card">
			<Card.Header class="opencode-editor__card-header">
				<div class="opencode-editor__card-heading">
					<FileCogIcon />
					<div>
						<Card.Title>Edit prompt</Card.Title>
						<Card.Description>
							The prompt is scoped to the selected file before it is sent to OpenCode.
						</Card.Description>
					</div>
				</div>
			</Card.Header>
			<Card.Content class="opencode-editor__card-content">
				<form method="POST" action="?/editFile" class="opencode-editor__form">
					<input type="hidden" name="experienceId" value={selectedExperienceId} />
					<input type="hidden" name="fileName" value={selectedFileName} />
					<div class="opencode-editor__field">
						<span class="opencode-editor__label">Prompt</span>
						<Textarea
							name="prompt"
							placeholder="Describe the change you want in the selected file."
							value={form?.prompt ?? ""}
						/>
					</div>
					<div class="opencode-editor__button-row">
						<Button
							disabled={data.openrouterStatus.state !== "valid"}
							type="submit"
						>
							<WandSparklesIcon />
							Edit file
						</Button>
						{#if data.openrouterStatus.state !== "valid"}
							<p class="opencode-editor__warning">
								OpenCode is blocked until a valid OpenRouter API key is stored.
							</p>
						{/if}
					</div>
				</form>
			</Card.Content>
		</Card.Root>
	</div>

	<Card.Root class="opencode-editor__card">
		<Card.Header class="opencode-editor__card-header">
			<div class="opencode-editor__card-heading">
				<WandSparklesIcon />
				<div>
					<Card.Title>Latest response</Card.Title>
					<Card.Description>OpenCode answer and changed files for the last request.</Card.Description>
				</div>
			</div>
		</Card.Header>
		<Card.Content class="opencode-editor__card-content">
			<output class="opencode-editor__response">
				{form?.answer ?? form?.error ?? "No edit submitted yet."}
			</output>

			{#if form?.responseModelID}
				<p class="opencode-editor__meta">
					Model {form.responseModelID}
					{#if form?.responseCost != null}
						· Cost ${form.responseCost.toFixed(4)}
					{/if}
				</p>
			{/if}

			{#if form?.changedFiles?.length}
				<ul class="opencode-editor__changed-files">
					{#each form.changedFiles as file (file)}
						<li>{file}</li>
					{/each}
				</ul>
			{/if}
		</Card.Content>
	</Card.Root>
</section>
