<script lang="ts">
import type { Snippet } from "svelte";
import AppSidebar from "$lib/components/app-sidebar.svelte";
import { Separator } from "$lib/components/ui/separator";
import * as Sidebar from "$lib/components/ui/sidebar";

type ExperienceItem = {
	id: string;
	name: string;
};

let {
	eyebrow,
	title,
	experiences,
	children,
}: {
	eyebrow: string;
	title: string;
	experiences: ExperienceItem[];
	children?: Snippet;
} = $props();
</script>

<Sidebar.Provider class="dark">
	<AppSidebar {experiences} />

	<Sidebar.Inset>
		<header class="bench-bar">
			<div class="bench-bar__inner">
				<Sidebar.Trigger />
				<Separator orientation="vertical" class="bench-bar__separator" />
				<div class="bench-stack">
					<p class="bench-text">{eyebrow}</p>
					<h1>{title}</h1>
				</div>
			</div>
		</header>

		<div class="bench-page">
			{@render children?.()}
		</div>
	</Sidebar.Inset>
</Sidebar.Provider>
