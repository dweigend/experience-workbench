<script lang="ts">
import type { Snippet } from "svelte";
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

<section class="opencode-settings__surface">
	<div class="opencode-settings__surface-header">
		<div class="opencode-settings__surface-heading">
			{#if icon}
				{@render icon()}
			{/if}
			<div>
				<h3 class="opencode-settings__section-title">{title}</h3>
				{#if description}
					<p class="opencode-settings__section-copy">{description}</p>
				{/if}
			</div>
		</div>
		{#if aside}
			<div class="opencode-settings__surface-aside">
				{@render aside()}
			</div>
		{/if}
	</div>
	<Separator />
	{@render children?.()}
</section>
