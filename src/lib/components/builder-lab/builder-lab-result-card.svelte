<script lang="ts">
	import { Badge } from "$lib/components/ui/badge";
	import { Button } from "$lib/components/ui/button";
	import {
		getExperienceBuilderModuleDefinition,
		type ExperienceBuilderModuleId,
	} from "$lib/experiences/builder";
	import type { BuilderIntentPlanResult } from "$lib/opencode/builder-intent-planner";

	let {
		currentModuleId,
		onUseRecommendedModule,
		result,
	}: {
		currentModuleId: ExperienceBuilderModuleId;
		onUseRecommendedModule: (moduleId: ExperienceBuilderModuleId) => void;
		result: BuilderIntentPlanResult;
	} = $props();

	const classificationBadge = $derived.by(() => {
		switch (result.classification) {
			case "local-current":
				return { label: "Local to current module", variant: "success" as const };
			case "local-other":
				return { label: "Local to another module", variant: "warning" as const };
			default:
				return { label: "Global request", variant: "secondary" as const };
		}
	});
	const nextActionLabel = $derived.by(() => {
		switch (result.nextAction) {
			case "run_here":
				return "Run here";
			case "switch_module":
				return "Switch module";
			default:
				return "Review plan";
		}
	});
	const recommendedModule = $derived(
		getExperienceBuilderModuleDefinition(result.recommendedModuleId),
	);
</script>

<div class="bench-stack">
	<div class="bench-row">
		<Badge variant={classificationBadge.variant}>{classificationBadge.label}</Badge>
		<Badge variant="outline">{nextActionLabel}</Badge>
		<Badge variant="outline">{result.strategyId}</Badge>
	</div>

	<div class="bench-grid">
		<div class="bench-stack">
			<span class="bench-label">Recommended module</span>
			<p class="bench-text">{recommendedModule.fileName}</p>
		</div>
		<div class="bench-stack">
			<span class="bench-label">Current module</span>
			<p class="bench-text">{getExperienceBuilderModuleDefinition(currentModuleId).fileName}</p>
		</div>
		<div class="bench-stack">
			<span class="bench-label">Direct execution</span>
			<p class="bench-text">{result.canExecuteDirectly ? "Allowed" : "Blocked"}</p>
		</div>
	</div>

	<div class="bench-stack">
		<span class="bench-label">Why</span>
		<p class="bench-text">{result.rationale}</p>
		{#if result.whyNot}
			<p class="bench-text">{result.whyNot}</p>
		{/if}
	</div>

	<div class="bench-stack">
		<span class="bench-label">Candidates</span>
		<div class="bench-row">
			{#each result.candidateModuleIds as moduleId (moduleId)}
				<Badge variant="outline">
					{getExperienceBuilderModuleDefinition(moduleId).fileName}
				</Badge>
			{/each}
		</div>
	</div>

	{#if result.candidates.length > 0}
		<div class="bench-stack">
			<span class="bench-label">Matched terms</span>
			{#each result.candidates as candidate (candidate.moduleId)}
				<p class="bench-text">
					{getExperienceBuilderModuleDefinition(candidate.moduleId).fileName}: {candidate.matchedTerms.join(", ") || "no strong term overlap"}
				</p>
			{/each}
		</div>
	{/if}

	{#if result.classification === "local-other"}
		<Button
			type="button"
			variant="outline"
			onclick={() => {
				onUseRecommendedModule(result.recommendedModuleId);
			}}
		>
			Use {recommendedModule.fileName}
		</Button>
	{/if}
</div>
