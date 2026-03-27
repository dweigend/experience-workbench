<script lang="ts">
	import ArrowUpRightIcon from "@lucide/svelte/icons/arrow-up-right";
	import ExpandIcon from "@lucide/svelte/icons/expand";
	import { TEMPLATE_PREVIEW_ID } from "$lib/experiences/catalog";
	import { Button } from "$lib/components/ui/button";
	import * as Card from "$lib/components/ui/card";

	interface Props {
		selectedExperienceId: string;
	}

	let { selectedExperienceId }: Props = $props();

	const previewId = $derived(selectedExperienceId || TEMPLATE_PREVIEW_ID);
</script>

<Card.Root class="h-full overflow-hidden">
	<Card.Header class="border-b">
		<div class="flex items-start justify-between gap-3">
			<div class="space-y-1">
				<Card.Title>Live preview</Card.Title>
				<Card.Description>
					Embedded scaffold for the flight renderer. Full live sync comes in a later step.
				</Card.Description>
			</div>
			<div class="flex flex-wrap gap-2">
				<Button href={`/play/${previewId}`} size="sm" variant="outline">
					<ArrowUpRightIcon />
					Open
				</Button>
				<Button disabled size="sm" variant="outline">
					<ExpandIcon />
					Expand
				</Button>
			</div>
		</div>
	</Card.Header>
	<Card.Content class="h-[calc(100%-5.5rem)] p-0">
		<iframe
			class="h-full min-h-[34rem] w-full border-0 bg-black"
			src={`/play/${previewId}`}
			title="Builder live preview"
		></iframe>
	</Card.Content>
</Card.Root>
