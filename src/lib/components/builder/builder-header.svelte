<script lang="ts">
	import ArrowUpRightIcon from "@lucide/svelte/icons/arrow-up-right";
	import { TEMPLATE_PREVIEW_ID } from "$lib/experiences/catalog";
	import { Button } from "$lib/components/ui/button";

	interface Props {
		selectedExperienceId: string;
	}

	let { selectedExperienceId }: Props = $props();
</script>

<header class="bench-hero">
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
