<script lang="ts">
import ArrowUpRightIcon from "@lucide/svelte/icons/arrow-up-right";
import BoxIcon from "@lucide/svelte/icons/box";
import FilePlus2Icon from "@lucide/svelte/icons/file-plus-2";
import SparklesIcon from "@lucide/svelte/icons/sparkles";
import WandSparklesIcon from "@lucide/svelte/icons/wand-sparkles";
import { TEMPLATE_PREVIEW_ID } from "$lib/experiences/catalog";
import { Button } from "$lib/components/ui/button";
import * as Card from "$lib/components/ui/card";
import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
import { Input } from "$lib/components/ui/input";
import { Textarea } from "$lib/components/ui/textarea";
import * as Tabs from "$lib/components/ui/tabs";
import type { ActionData, PageData } from "../../../routes/builder/$types";

let { data, form }: { data: PageData; form: ActionData } = $props();

let selectedExperienceId = $state("");
let selectedModuleId = $state("");
let lastServerSelection = $state("");

const selectedExperience = $derived(
	data.experiences.find((experience) => experience.id === selectedExperienceId),
);

const selectedModule = $derived(
	selectedExperience?.modules.find((module) => module.id === selectedModuleId),
);

$effect(() => {
	const nextExperienceId = form?.selectedExperienceId ?? data.selectedExperienceId;
	const nextModuleId = form?.selectedModuleId ?? data.selectedModuleId;
	const selectionToken = `${nextExperienceId}:${nextModuleId}`;

	if (selectionToken !== lastServerSelection) {
		selectedExperienceId = nextExperienceId;
		selectedModuleId = nextModuleId;
		lastServerSelection = selectionToken;
	}

	const fallbackModuleId = selectedExperience?.modules[0]?.id ?? "";

	if (!selectedExperience?.modules.some((module) => module.id === selectedModuleId)) {
		selectedModuleId = fallbackModuleId;
	}
});
</script>

<section class="bench-stack">
	<header class="bench-hero">
		<div class="bench-hero__copy bench-stack">
			<p class="bench-text">Experience Builder</p>
			<h2 class="bench-title">File-scoped world building</h2>
			<p class="bench-text">
				Der Builder koppelt Experience-Scaffolding mit dateischarfen OpenCode-Edits, damit neue
				Welten und gezielte Änderungen mit kleinem, klarem Kontext entstehen.
			</p>
		</div>
		<div class="bench-row">
			<Button href={`/play/${TEMPLATE_PREVIEW_ID}`} variant="outline">
				<ArrowUpRightIcon />
				Test template
			</Button>
			{#if selectedExperienceId}
				<Button href={`/play/${selectedExperienceId}`} variant="outline">
					<ArrowUpRightIcon />
					Preview
				</Button>
			{/if}
		</div>
	</header>

	<div class="bench-grid">
		<Card.Root size="sm">
			<Card.Header>
				<Card.Description>Runtime</Card.Description>
				<Card.Title>{data.opencodeStatus.ready ? "Ready" : "Unavailable"}</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="bench-text">
					{#if data.opencodeStatus.ready}
						{data.opencodeStatus.url} · {data.opencodeStatus.sessionCount} sessions
					{:else}
						{data.opencodeStatus.error}
					{/if}
				</p>
			</Card.Content>
		</Card.Root>

		<Card.Root size="sm">
			<Card.Header>
				<Card.Description>Provider</Card.Description>
				<Card.Title>{data.openrouterStatus.state === "valid" ? "Connected" : "Blocked"}</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="bench-text">{data.openrouterStatus.message}</p>
			</Card.Content>
		</Card.Root>

		<Card.Root size="sm">
			<Card.Header>
				<Card.Description>Model</Card.Description>
				<Card.Title>{data.defaultModelId}</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="bench-text">Die Builder-Edits laufen über das konfigurierte OpenCode-Modell.</p>
			</Card.Content>
		</Card.Root>

		<Card.Root size="sm">
			<Card.Header>
				<Card.Description>Structure</Card.Description>
				<Card.Title>{selectedExperience?.structure ?? "Unknown"}</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="bench-text">
					{selectedExperience
						? `${selectedExperience.modules.length} Builder-Module erkannt.`
						: "Noch keine Experience ausgewählt."}
				</p>
			</Card.Content>
		</Card.Root>
	</div>

	<div class="bench-grid">
		<Card.Root>
			<Card.Header>
				<div class="bench-row">
					<FilePlus2Icon />
					<div>
						<Card.Title>Create experience</Card.Title>
						<Card.Description>
							Neue Experiences werden direkt mit dem Builder-Template scaffolded.
						</Card.Description>
					</div>
				</div>
			</Card.Header>
			<Card.Content>
				<form method="POST" action="?/createExperience" class="bench-stack">
					<div class="bench-grid">
						<div class="bench-stack">
							<span class="bench-label">Title</span>
							<Input name="title" placeholder="Crystal Garden" value={form?.title ?? ""} />
						</div>
						<div class="bench-stack">
							<span class="bench-label">Keywords</span>
							<Input
								name="keywords"
								placeholder="fog, prism, floating shards"
								value={form?.keywords ?? ""}
							/>
						</div>
					</div>

					<div class="bench-stack">
						<span class="bench-label">Author</span>
						<Input name="author" placeholder="ICAROS Lab" value={form?.author ?? ""} />
					</div>

					<div class="bench-row">
						<Button type="submit">
							<SparklesIcon />
							Create scaffold
						</Button>
						{#if form?.createExperienceError}
							<p class="bench-text bench-text--error">{form.createExperienceError}</p>
						{/if}
						{#if form?.createExperienceMessage}
							<p class="bench-text">{form.createExperienceMessage}</p>
						{/if}
					</div>
				</form>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<div class="bench-row">
					<BoxIcon />
					<div>
						<Card.Title>Workspace target</Card.Title>
						<Card.Description>
							Wähle die Experience und dann den Capability-Tab für einen fokussierten Edit.
						</Card.Description>
					</div>
				</div>
			</Card.Header>
			<Card.Content class="bench-stack">
				<div class="bench-stack">
					<span class="bench-label">Experience</span>
					<DropdownMenu.Root>
						<DropdownMenu.Trigger>
							{#snippet child({ props })}
								<Button {...props} class="bench-select-trigger" type="button" variant="outline">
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

				{#if selectedExperience}
					<Tabs.Root bind:value={selectedModuleId} class="bench-stack">
						<Tabs.List class="bench-tab-list">
							{#each selectedExperience.modules as module (module.id)}
								<Tabs.Trigger value={module.id}>{module.title}</Tabs.Trigger>
							{/each}
						</Tabs.List>
					</Tabs.Root>

					{#if selectedModule}
						<div class="bench-stack">
							<p class="bench-label">{selectedModule.fileName}</p>
							<p class="bench-text">{selectedModule.description}</p>
						</div>
					{/if}

					{#if selectedExperience.addableModules.length > 0}
						<div class="bench-stack">
							<span class="bench-label">Extensions</span>
							<div class="bench-row">
								{#each selectedExperience.addableModules as module (module.id)}
									<form method="POST" action="?/addModule">
										<input type="hidden" name="experienceId" value={selectedExperienceId} />
										<input type="hidden" name="moduleId" value={module.id} />
										<Button size="sm" type="submit" variant="outline">{module.title}</Button>
									</form>
								{/each}
							</div>
							{#if form?.moduleMessage}
								<p class="bench-text">{form.moduleMessage}</p>
							{/if}
							{#if form?.moduleError}
								<p class="bench-text bench-text--error">{form.moduleError}</p>
							{/if}
						</div>
					{/if}
				{/if}
			</Card.Content>
		</Card.Root>
	</div>

	<Card.Root>
		<Card.Header>
			<div class="bench-row">
				<WandSparklesIcon />
				<div>
					<Card.Title>Module prompt</Card.Title>
					<Card.Description>
						Der Prompt wird auf genau eine bekannte Builder-Datei begrenzt.
					</Card.Description>
				</div>
			</div>
		</Card.Header>
		<Card.Content>
			<form method="POST" action="?/editModule" class="bench-stack">
				<input type="hidden" name="experienceId" value={selectedExperienceId} />
				<input type="hidden" name="moduleId" value={selectedModuleId} />

				<div class="bench-stack">
					<span class="bench-label">Prompt</span>
					<Textarea
						name="prompt"
						placeholder="Describe the exact change you want in the selected builder module."
						value={form?.prompt ?? ""}
					/>
				</div>

				<div class="bench-row">
					<Button disabled={data.openrouterStatus.state !== "valid"} type="submit">
						<WandSparklesIcon />
						Edit module
					</Button>
					{#if data.openrouterStatus.state !== "valid"}
						<p class="bench-text">
							OpenCode ist blockiert, bis ein gültiger OpenRouter-Key gespeichert ist.
						</p>
					{/if}
					{#if form?.error}
						<p class="bench-text bench-text--error">{form.error}</p>
					{/if}
				</div>
			</form>
		</Card.Content>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<Card.Title>Latest response</Card.Title>
			<Card.Description>Antwort und Dateidiff der letzten Builder-Anfrage.</Card.Description>
		</Card.Header>
		<Card.Content class="bench-stack">
			<output class="bench-response">
				{form?.answer ?? "Noch kein Builder-Edit ausgeführt."}
			</output>

			{#if form?.responseModelID}
				<p class="bench-text">
					Model {form.responseModelID}
					{#if form?.responseCost != null}
						· Cost ${form.responseCost.toFixed(4)}
					{/if}
				</p>
			{/if}

			{#if form?.changedFiles?.length}
				<ul class="bench-text">
					{#each form.changedFiles as file (file)}
						<li>{file}</li>
					{/each}
				</ul>
			{/if}
		</Card.Content>
	</Card.Root>
</section>
