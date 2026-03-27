<script lang="ts">
	import WorkspaceShell from "$lib/components/workspace-shell.svelte";
	import type { LayoutProps } from "./$types";

	let { data, children }: LayoutProps = $props();
</script>

<WorkspaceShell
	eyebrow="Workspace"
	title="Experience Builder"
	experiences={data.experiences.map((experience) => ({
		id: experience.id,
		name: experience.name,
	}))}
>
	{@render children()}
</WorkspaceShell>
