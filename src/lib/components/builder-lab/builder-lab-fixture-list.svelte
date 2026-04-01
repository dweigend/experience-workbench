<script lang="ts">
	import { Badge } from "$lib/components/ui/badge";
	import { Button } from "$lib/components/ui/button";
	import type { BuilderIntentPlannerFixture } from "$lib/opencode/builder-intent-planner-fixtures";

	let {
		fixtures,
		onUseFixture,
	}: {
		fixtures: BuilderIntentPlannerFixture[];
		onUseFixture: (fixture: BuilderIntentPlannerFixture) => void;
	} = $props();
</script>

<div class="bench-stack">
	{#each fixtures as fixture (fixture.id)}
		<Button
			type="button"
			variant="outline"
			class="bench-select-trigger"
			onclick={() => {
				onUseFixture(fixture);
			}}
		>
			<span>{fixture.label}</span>
			<Badge variant="outline">{fixture.expectedClassification}</Badge>
		</Button>
		<p class="bench-text">{fixture.note}</p>
	{/each}
</div>
