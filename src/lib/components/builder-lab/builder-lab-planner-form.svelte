<script lang="ts">
	import { Button } from "$lib/components/ui/button";
	import { Label } from "$lib/components/ui/label";
	import * as Select from "$lib/components/ui/select";
	import { Textarea } from "$lib/components/ui/textarea";
	import type {
		BuilderLabExperienceOption,
		BuilderLabPlannerStrategyOption,
	} from "./types";

	let {
		canExecute = false,
		executeDisabledReason = "",
		experiences,
		moduleOptions,
		promptText = $bindable(""),
		selectedExperienceId = $bindable(""),
		selectedModuleId = $bindable(""),
		selectedStrategyId = $bindable(""),
		strategies,
	}: {
		canExecute?: boolean;
		executeDisabledReason?: string;
		experiences: BuilderLabExperienceOption[];
		moduleOptions: BuilderLabExperienceOption["modules"];
		promptText?: string;
		selectedExperienceId?: string;
		selectedModuleId?: string;
		selectedStrategyId?: string;
		strategies: BuilderLabPlannerStrategyOption[];
	} = $props();

	const selectedExperienceLabel = $derived(
		experiences.find((experience) => experience.id === selectedExperienceId)?.name ??
			"Select experience",
	);
	const selectedModuleLabel = $derived(
		moduleOptions.find((module) => module.id === selectedModuleId)?.fileName ?? "Select module",
	);
	const selectedStrategy = $derived(
		strategies.find((strategy) => strategy.id === selectedStrategyId) ?? null,
	);
	const canCheck = $derived(
		Boolean(selectedExperienceId && selectedModuleId && promptText.trim().length > 0),
	);
</script>

<form method="POST" class="bench-stack">
	<input type="hidden" name="experienceId" value={selectedExperienceId} />
	<input type="hidden" name="moduleId" value={selectedModuleId} />
	<input type="hidden" name="strategyId" value={selectedStrategyId} />

	<div class="bench-grid">
		<div class="bench-stack">
			<Label for="builder-lab-experience">Experience</Label>
			<Select.Root type="single" bind:value={selectedExperienceId}>
				<Select.Trigger id="builder-lab-experience" class="bench-select-trigger">
					{selectedExperienceLabel}
				</Select.Trigger>
				<Select.Content>
					{#each experiences as experience (experience.id)}
						<Select.Item value={experience.id} label={experience.name}>
							{experience.name}
						</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
		</div>

		<div class="bench-stack">
			<Label for="builder-lab-module">Current module</Label>
			<Select.Root type="single" bind:value={selectedModuleId}>
				<Select.Trigger id="builder-lab-module" class="bench-select-trigger">
					{selectedModuleLabel}
				</Select.Trigger>
				<Select.Content>
					{#each moduleOptions as module (module.id)}
						<Select.Item value={module.id} label={module.fileName}>
							{module.fileName}
						</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
		</div>
	</div>

	<div class="bench-stack">
		<Label for="builder-lab-strategy">Strategy</Label>
		<Select.Root type="single" bind:value={selectedStrategyId}>
			<Select.Trigger id="builder-lab-strategy" class="bench-select-trigger">
				{selectedStrategy?.label ?? "Select strategy"}
			</Select.Trigger>
			<Select.Content>
				{#each strategies as strategy (strategy.id)}
					<Select.Item value={strategy.id} label={strategy.label}>
						{strategy.label}
					</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
		{#if selectedStrategy}
			<p class="bench-text">{selectedStrategy.description}</p>
		{/if}
	</div>

	<div class="bench-stack">
		<Label for="builder-lab-prompt">Prompt</Label>
		<Textarea
			id="builder-lab-prompt"
			name="prompt"
			bind:value={promptText}
			placeholder="Describe the change you want to classify before you run anything."
		/>
	</div>

	<div class="bench-row">
		<Button formaction="?/checkPrompt" type="submit" disabled={!canCheck}>
			Check
		</Button>
		{#if canExecute}
			<Button formaction="?/executePrompt" type="submit" disabled={!canCheck}>
				Execute
			</Button>
		{/if}
	</div>

	{#if !canExecute && executeDisabledReason}
		<p class="bench-text">{executeDisabledReason}</p>
	{/if}
</form>
