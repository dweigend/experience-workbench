<script lang="ts">
import ExperienceBuilder from "$lib/components/builder/experience-builder.svelte";
import WorkspaceShell from "$lib/components/workspace-shell.svelte";
import type { ActionData, PageData } from "./$types";

let props: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head>
	<title>Experience Builder</title>
</svelte:head>

<WorkspaceShell
	eyebrow="Workspace"
	title="Experience Builder"
	experiences={props.data.experiences.map((experience) => ({
		id: experience.id,
		name: experience.name,
	}))}
>
	<ExperienceBuilder data={props.data} form={props.form} />
</WorkspaceShell>
