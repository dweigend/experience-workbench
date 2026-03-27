<script lang="ts">
	import BoxIcon from "@lucide/svelte/icons/box";
	import { Button } from "$lib/components/ui/button";
	import * as Card from "$lib/components/ui/card";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import * as Tabs from "$lib/components/ui/tabs";
	import type {
		BuilderExperience,
		BuilderModule,
		ExperienceBuilderData,
		ExperienceBuilderForm,
	} from "./experience-builder.types";

	interface Props {
		data: ExperienceBuilderData;
		form: ExperienceBuilderForm;
		selectedExperienceId: string;
		selectedModuleId: string;
		selectedExperience: BuilderExperience | undefined;
		selectedModule: BuilderModule | undefined;
	}

	let {
		data,
		form,
		selectedExperienceId = $bindable(),
		selectedModuleId = $bindable(),
		selectedExperience,
		selectedModule,
	}: Props = $props();
</script>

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
