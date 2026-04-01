<script lang="ts">
	import BuilderLabExecutionBanner from "$lib/components/builder-lab/builder-lab-execution-banner.svelte";
	import BuilderLabFixtureList from "$lib/components/builder-lab/builder-lab-fixture-list.svelte";
	import BuilderLabPlannerForm from "$lib/components/builder-lab/builder-lab-planner-form.svelte";
	import BuilderLabResultCard from "$lib/components/builder-lab/builder-lab-result-card.svelte";
	import { Badge } from "$lib/components/ui/badge";
	import { Button } from "$lib/components/ui/button";
	import * as Card from "$lib/components/ui/card";
	import { Separator } from "$lib/components/ui/separator";
	import type { BuilderIntentPlannerFixture } from "$lib/opencode/builder-intent-planner-fixtures";
	import type { PageProps } from "./$types";

	let { data, form }: PageProps = $props();

	function getInitialSelectedExperienceId() {
		return form?.selectedExperienceId ?? data.selectedExperienceId;
	}

	function getInitialSelectedModuleId() {
		return form?.selectedModuleId ?? data.selectedModuleId;
	}

	function getInitialSelectedStrategyId() {
		return form?.selectedStrategyId ?? data.defaultStrategyId;
	}

	function getInitialPromptText() {
		return form?.prompt ?? "";
	}

	let selectedExperienceId = $state(getInitialSelectedExperienceId());
	let selectedModuleId = $state(getInitialSelectedModuleId());
	let selectedStrategyId = $state(getInitialSelectedStrategyId());
	let promptText = $state(getInitialPromptText());

	const selectedExperience = $derived(
		data.experiences.find((experience) => experience.id === selectedExperienceId) ?? null,
	);
	const moduleOptions = $derived(selectedExperience?.modules ?? []);
	const selectedModule = $derived(
		moduleOptions.find((module) => module.id === selectedModuleId) ?? null,
	);
	const builderHref = $derived.by(() => {
		if (!selectedExperience || !selectedModule) {
			return "/builder";
		}

		return `/builder?experience=${selectedExperience.id}&module=${selectedModule.id}`;
	});
	const plannerResult = $derived.by(() => {
		if (!form?.plannerResult) {
			return null;
		}

		if (
			form.selectedExperienceId !== selectedExperienceId ||
			form.selectedModuleId !== selectedModuleId ||
			form.selectedStrategyId !== selectedStrategyId ||
			form.prompt.trim() !== promptText.trim()
		) {
			return null;
		}

		return form.plannerResult;
	});
	const plannerError = $derived.by(() => {
		if (!form?.plannerError) {
			return "";
		}

		if (
			form.selectedExperienceId !== selectedExperienceId ||
			form.selectedModuleId !== selectedModuleId ||
			form.selectedStrategyId !== selectedStrategyId ||
			form.prompt.trim() !== promptText.trim()
		) {
			return "";
		}

		return form.plannerError;
	});
	const builderMessage = $derived.by(() => {
		if (!form?.builderMessage || !plannerResult) {
			return "";
		}

		return form.builderMessage;
	});
	const builderError = $derived.by(() => {
		if (!form?.builderError) {
			return "";
		}

		if (
			form.selectedExperienceId !== selectedExperienceId ||
			form.selectedModuleId !== selectedModuleId ||
			form.selectedStrategyId !== selectedStrategyId ||
			form.prompt.trim() !== promptText.trim()
		) {
			return "";
		}

		return form.builderError;
	});
	const executionSummary = $derived.by(() => {
		if (!form?.executionSummary || !plannerResult) {
			return null;
		}

		return form.executionSummary;
	});
	const executeDisabledReason = $derived.by(() => {
		if (!plannerResult) {
			return "Check the prompt first to decide whether direct execution is allowed.";
		}

		if (plannerResult.canExecuteDirectly) {
			return "";
		}

		if (plannerResult.classification === "local-other") {
			return "Execution is blocked until the prompt matches the current module.";
		}

		return "Global requests stay in review mode in the first lab slice.";
	});

	$effect(() => {
		if (!selectedExperience) {
			selectedModuleId = "";
			return;
		}

		if (selectedExperience.modules.some((module) => module.id === selectedModuleId)) {
			return;
		}

		selectedModuleId = selectedExperience.modules[0]?.id ?? "";
	});

	function applyFixture(fixture: BuilderIntentPlannerFixture) {
		promptText = fixture.prompt;
	}
</script>

<svelte:head>
	<title>Builder Lab</title>
</svelte:head>

{#if data.experiences.length === 0}
	<section class="bench-stack">
		<Card.Root>
			<Card.Content class="bench-stack">
				<p class="bench-label">Builder Lab</p>
				<p class="bench-text">
					No experiences are available yet. Scaffold one in the Builder before using the lab.
				</p>
			</Card.Content>
		</Card.Root>
	</section>
{:else}
	<section class="bench-stack">
		<div class="bench-hero">
			<div class="bench-hero__copy bench-stack">
				<p class="bench-label">Builder Lab</p>
				<h1 class="bench-title">Prompt ownership before UI integration</h1>
				<p class="bench-text">
					This temporary route tests how creative prompts map to Builder modules before we
					decide how much of the interaction belongs in the production Builder.
				</p>
			</div>

			<div class="bench-row">
				<Badge variant="secondary">Hidden dev route</Badge>
				{#if selectedExperience && selectedModule}
					<Button href={builderHref} variant="outline">Open Builder</Button>
				{/if}
			</div>
		</div>

		<div class="bench-grid">
			<Card.Root>
				<Card.Header>
					<Card.Title>Planner input</Card.Title>
					<Card.Description>
						Select an experience, choose the current module, then classify the prompt before
						you run anything.
					</Card.Description>
				</Card.Header>
				<Separator />
				<Card.Content class="bench-stack">
					<BuilderLabPlannerForm
						bind:promptText
						bind:selectedExperienceId
						bind:selectedModuleId
						bind:selectedStrategyId
						canExecute={plannerResult?.canExecuteDirectly ?? false}
						executeDisabledReason={executeDisabledReason}
						experiences={data.experiences}
						{moduleOptions}
						strategies={data.plannerStrategies}
					/>
					{#if plannerError}
						<p class="bench-text bench-text--error">{plannerError}</p>
					{/if}
					{#if builderError}
						<p class="bench-text bench-text--error">{builderError}</p>
					{/if}
					{#if builderMessage}
						<p class="bench-text bench-text--success">{builderMessage}</p>
					{/if}
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header>
					<Card.Title>Prompt fixtures</Card.Title>
					<Card.Description>
						Load a known prompt to compare strategies and ownership outcomes without editing
						your live Builder surface.
					</Card.Description>
				</Card.Header>
				<Separator />
				<Card.Content>
					<BuilderLabFixtureList
						fixtures={data.plannerFixtures}
						onUseFixture={applyFixture}
					/>
				</Card.Content>
			</Card.Root>
		</div>

		<div class="bench-grid">
			<Card.Root>
				<Card.Header>
					<Card.Title>Planner result</Card.Title>
					<Card.Description>
						The result stays compact on purpose: classification, recommendation, and next
						action only.
					</Card.Description>
				</Card.Header>
				<Separator />
				<Card.Content class="bench-stack">
					{#if plannerResult && selectedModule}
						<BuilderLabResultCard
							currentModuleId={selectedModule.id}
							onUseRecommendedModule={(moduleId) => {
								selectedModuleId = moduleId;
							}}
							result={plannerResult}
						/>
					{:else}
						<p class="bench-text">
							Run a check to see whether the prompt stays local, wants another module, or
							looks global.
						</p>
					{/if}
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header>
					<Card.Title>Execution gate</Card.Title>
					<Card.Description>
						In this first slice, direct execution stays limited to prompts that remain local
						to the current module.
					</Card.Description>
				</Card.Header>
				<Separator />
				<Card.Content class="bench-stack">
					{#if executionSummary}
						<BuilderLabExecutionBanner execution={executionSummary} />
					{:else if plannerResult}
						<p class="bench-text">
							{plannerResult.canExecuteDirectly
								? "This prompt is eligible for direct execution from the lab."
								: executeDisabledReason}
						</p>
					{:else}
						<p class="bench-text">
							The lab stays read-mostly until a checked prompt proves that one-file execution
							is safe.
						</p>
					{/if}
				</Card.Content>
			</Card.Root>
		</div>
	</section>
{/if}
