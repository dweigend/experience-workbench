<script lang="ts">
/**
 * Homepage for the experience catalog.
 * Renders the creation form and the list of registered experiences.
 */
import CompassIcon from "@lucide/svelte/icons/compass";
import FileTextIcon from "@lucide/svelte/icons/file-text";
import WandSparklesIcon from "@lucide/svelte/icons/wand-sparkles";
import WorkspaceShell from "$lib/components/workspace-shell.svelte";
import { Button } from "$lib/components/ui/button";
import { Input } from "$lib/components/ui/input";
import type { ActionData, PageData } from "./$types";

let props: { data: PageData; form: ActionData } = $props();

const navigationItems = [
	{
		title: "Catalog",
		href: "/",
		icon: CompassIcon,
		isActive: true,
	},
	{
		title: "OpenCode",
		href: "/opencode",
		icon: WandSparklesIcon,
	},
	{
		title: "Docs",
		href: "https://shadcn-svelte.com/blocks/sidebar",
		icon: FileTextIcon,
	},
];
</script>

<svelte:head>
	<title>Experience Bench</title>
</svelte:head>

<WorkspaceShell
	eyebrow="Workspace"
	title="Experience Catalog"
	pageClass="bench-page--catalog"
	{navigationItems}
	experiences={props.data.experiences.map((experience) => ({
		id: experience.id,
		name: experience.name,
	}))}
>
	<section class="bench-panel bench-section">
		<h2 class="bench-panel__title">New Experience</h2>
		<form method="POST" action="?/createExperience" class="bench-form">
			<Input
				class="bench-input"
				name="title"
				placeholder="Titel"
				value={props.form?.title ?? ""}
			/>
			<Input
				class="bench-input"
				name="keywords"
				placeholder="Stichwörter, getrennt durch Kommas"
				value={props.form?.keywords ?? ""}
			/>
			<Button class="bench-action" type="submit">Create experience</Button>
		</form>
		<p class="bench-feedback">
			{props.form?.createExperienceError ??
				props.form?.createExperienceMessage ??
				""}
		</p>
	</section>

	<div class="bench-grid">
		{#each props.data.experiences as exp (exp.id)}
			<a href="/play/{exp.id}" class="bench-card">
				<h2 class="bench-card__title">{exp.name}</h2>
				<p class="bench-card__description">{exp.description}</p>
				<span class="bench-card__meta">v{exp.version} · {exp.author}</span>
			</a>
		{/each}
	</div>
</WorkspaceShell>
