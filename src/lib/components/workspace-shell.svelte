<script lang="ts">
import { page } from "$app/state";
import type { Snippet } from "svelte";
import AppSidebar from "$lib/components/app-sidebar.svelte";
import { Separator } from "$lib/components/ui/separator";
import * as Sidebar from "$lib/components/ui/sidebar";

let {
	eyebrow,
	title,
	contentWidth = "default",
	children,
}: {
	eyebrow: string;
	title: string;
	contentWidth?: "default" | "full";
	children?: Snippet;
} = $props();

const experiences = $derived(page.data.workspaceExperiences ?? []);
</script>

<Sidebar.Provider>
	<AppSidebar {experiences} />

	<Sidebar.Inset>
		<header class="bench-bar">
			<div class="bench-bar__inner">
				<Sidebar.Trigger class="-ml-1" />
				<Separator orientation="vertical" class="mr-2 h-4" />
				<nav class="bench-breadcrumb">
					<span>{eyebrow}</span>
					<span aria-hidden="true">/</span>
					<span class="bench-breadcrumb__current">{title}</span>
				</nav>
			</div>
		</header>

		<div class="bench-page" data-width={contentWidth}>
			{@render children?.()}
		</div>
	</Sidebar.Inset>
</Sidebar.Provider>
