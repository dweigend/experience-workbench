<script lang="ts">
	import { Badge } from "$lib/components/ui/badge";
	import type { BuilderLabExecutionSummary } from "./types";

	let {
		execution,
	}: {
		execution: BuilderLabExecutionSummary;
	} = $props();
</script>

<div class="bench-stack">
	<div class="bench-row">
		<Badge variant={execution.validationOk ? "success" : "warning"}>
			{execution.statusLabel}
		</Badge>
		<Badge variant="outline">{execution.fileName}</Badge>
	</div>

	<p class="bench-text">
		Changed files: {execution.changedFiles.length > 0 ? execution.changedFiles.join(", ") : "none"}
	</p>
</div>
