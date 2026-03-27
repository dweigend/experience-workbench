<script lang="ts">
import type { Snippet } from "svelte";
import * as Card from "$lib/components/ui/card";

let { children }: { children?: Snippet } = $props();
</script>

<Card.Root class="bench-builder-side-rail">
	<Card.Content class="bench-builder-side-rail__content">
		<div class="bench-builder-side-rail__stack">
			{@render children?.()}
		</div>
	</Card.Content>
</Card.Root>
