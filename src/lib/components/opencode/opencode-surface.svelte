<script lang="ts">
import type { Snippet } from "svelte";
import * as Card from "$lib/components/ui/card";
import { Separator } from "$lib/components/ui/separator";

let {
	title,
	description = "",
	icon,
	aside,
	children,
}: {
	title: string;
	description?: string;
	icon?: Snippet;
	aside?: Snippet;
	children?: Snippet;
} = $props();
</script>

<Card.Root>
	<Card.Header>
		<div class="bench-surface-header">
			{#if icon}
				<span class="bench-surface-icon">{@render icon()}</span>
			{/if}
			<div class="bench-surface-copy">
				<Card.Title>{title}</Card.Title>
				{#if description}
					<Card.Description>{description}</Card.Description>
				{/if}
			</div>
		</div>
		{#if aside}
			<Card.Action>
				{@render aside()}
			</Card.Action>
		{/if}
	</Card.Header>
	<Separator />
	<Card.Content class="bench-stack">
		{@render children?.()}
	</Card.Content>
</Card.Root>
