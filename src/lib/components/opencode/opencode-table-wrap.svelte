<script lang="ts">
import type { Snippet } from "svelte";

let { children }: { children?: Snippet } = $props();
</script>

<div class="opencode-settings__table-wrap">
	{@render children?.()}
</div>
