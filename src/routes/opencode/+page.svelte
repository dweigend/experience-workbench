<script lang="ts">
	import { Button } from "$lib/components/ui/button";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import { Input } from "$lib/components/ui/input";
	import type { ActionData, PageData } from "./$types";

	let props: { data: PageData; form: ActionData } = $props();
	let selectedExperienceId = $state("");
	let selectedFileName = $state("");
	let lastServerSelection = $state("");

	const selectedExperience = $derived(
		props.data.experiences.find(
			(experience) => experience.id === selectedExperienceId,
		),
	);

	$effect(() => {
		const nextExperienceId =
			props.form?.selectedExperienceId ?? props.data.selectedExperienceId;
		const nextFileName =
			props.form?.selectedFileName ?? props.data.selectedFileName;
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

<main class="workspace">
	<header>
		<h1>OpenCode</h1>
		<p>Select an experience file and edit it with a prompt.</p>
	</header>

	<section class="selectors">
		<div class="selector">
			<span>Experience</span>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button {...props} type="button" variant="outline">
							{selectedExperience?.name ?? "Select experience"}
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="start">
					<DropdownMenu.RadioGroup bind:value={selectedExperienceId}>
						{#each props.data.experiences as experience}
							<DropdownMenu.RadioItem value={experience.id}>
								{experience.name}
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>

		<div class="selector">
			<span>File</span>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button {...props} type="button" variant="outline">
							{selectedFileName || "Select file"}
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="start">
					<DropdownMenu.RadioGroup bind:value={selectedFileName}>
						{#each selectedExperience?.files ?? [] as fileName}
							<DropdownMenu.RadioItem value={fileName}>
								{fileName}
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>
	</section>

	<form method="POST" action="?/editFile" class="editor-form">
		<input type="hidden" name="experienceId" value={selectedExperienceId} />
		<input type="hidden" name="fileName" value={selectedFileName} />
		<Input
			name="prompt"
			placeholder="Prompt für die ausgewählte Datei"
			value={props.form?.prompt ?? ""}
		/>
		<Button type="submit">Edit file</Button>
	</form>

	<section class="response">
		<h2>Antwort</h2>
		<output>{props.form?.answer ?? props.form?.error ?? ""}</output>

		{#if props.form?.changedFiles?.length}
			<ul>
				{#each props.form.changedFiles as file}
					<li>{file}</li>
				{/each}
			</ul>
		{/if}
	</section>
</main>

<style>
	.workspace {
		max-width: 880px;
		margin: 0 auto;
		padding: 2rem 1.5rem 3rem;
	}

	header {
		margin-bottom: 1.5rem;
	}

	header h1 {
		margin: 0 0 0.5rem;
	}

	header p {
		margin: 0;
		color: #666;
	}

	.selectors {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
		margin-bottom: 1rem;
	}

	.selector,
	.response,
	.editor-form {
		display: grid;
		gap: 0.75rem;
	}

	.selector span,
	.response h2 {
		font-size: 0.95rem;
		font-weight: 600;
	}

	.editor-form {
		margin-bottom: 1.5rem;
	}

	.response {
		padding: 1rem;
		border: 1px solid #ddd;
		border-radius: 12px;
		background: rgba(255, 255, 255, 0.7);
	}

	.response h2,
	.response ul {
		margin: 0;
	}

	output {
		white-space: pre-wrap;
	}

	ul {
		padding-left: 1.25rem;
	}

	@media (max-width: 720px) {
		.selectors {
			grid-template-columns: 1fr;
		}
	}
</style>
