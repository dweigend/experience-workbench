<script lang="ts">
	import Layers3Icon from "@lucide/svelte/icons/layers-3";
	import { Button } from "$lib/components/ui/button";
	import * as Card from "$lib/components/ui/card";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import { ScrollArea } from "$lib/components/ui/scroll-area";
	import type {
		BuilderExperience,
		BuilderPageData,
		BuilderPageForm,
	} from "./builder.types";

	interface Props {
		data: BuilderPageData;
		form: BuilderPageForm;
		selectedExperienceId: string;
		selectedModuleId: string;
		selectedExperience: BuilderExperience | undefined;
	}

	let {
		data,
		form,
		selectedExperienceId = $bindable(),
		selectedModuleId = $bindable(),
		selectedExperience,
	}: Props = $props();
</script>

<Card.Root class="h-full">
	<Card.Header class="border-b">
		<div class="space-y-1">
			<Card.Title>Capabilities</Card.Title>
			<Card.Description>
				File-scoped builder areas for the selected experience.
			</Card.Description>
		</div>
	</Card.Header>

	<Card.Content class="flex h-[calc(100%-5.5rem)] flex-col p-0">
		<div class="border-b p-4">
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button {...props} class="w-full justify-between" type="button" variant="outline">
							{selectedExperience?.name ?? "Select experience"}
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="start" class="min-w-64">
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

		<ScrollArea class="min-h-0 flex-1">
			<div class="grid gap-2 p-3">
				{#each selectedExperience?.modules ?? [] as module (module.id)}
					<Button
						class="h-auto justify-start gap-3 px-3 py-3 text-left"
						onclick={() => {
							selectedModuleId = module.id;
						}}
						type="button"
						variant={module.id === selectedModuleId ? "default" : "ghost"}
					>
						<Layers3Icon />
						<span class="min-w-0 flex-1">
							<span class="block truncate">{module.title}</span>
							<span class="block text-xs opacity-70">{module.fileName}</span>
						</span>
					</Button>
				{/each}

				{#if !selectedExperience}
					<div class="rounded-lg border border-dashed p-4">
						<p class="bench-text">
							Choose an experience to start defining the new builder workspace.
						</p>
					</div>
				{/if}
			</div>
		</ScrollArea>

		<div class="border-t p-3">
			<p class="bench-text">Extension actions come back once the base layout is finalized.</p>

			{#if form?.moduleMessage}
				<p class="bench-text bench-text--success mt-2">{form.moduleMessage}</p>
			{/if}
			{#if form?.moduleError}
				<p class="bench-text bench-text--error mt-2">{form.moduleError}</p>
			{/if}
		</div>
	</Card.Content>
</Card.Root>
