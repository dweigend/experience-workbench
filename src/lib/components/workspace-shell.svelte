<script lang="ts">
import CompassIcon from "@lucide/svelte/icons/compass";
import AppSidebar from "$lib/components/app-sidebar.svelte";
import { Separator } from "$lib/components/ui/separator";
import * as Sidebar from "$lib/components/ui/sidebar";
import type { Snippet } from "svelte";

type NavigationItem = {
	title: string;
	href: string;
	icon: typeof CompassIcon;
	isActive?: boolean;
};

type ExperienceItem = {
	id: string;
	name: string;
};

let {
	eyebrow,
	title,
	pageClass = "",
	navigationItems,
	experiences,
	children,
}: {
	eyebrow: string;
	title: string;
	pageClass?: string;
	navigationItems: NavigationItem[];
	experiences: ExperienceItem[];
	children?: Snippet;
} = $props();
</script>

<Sidebar.Provider class="dark">
	<AppSidebar {navigationItems} {experiences} />

	<Sidebar.Inset>
		<header class="workspace-shell__header">
			<div class="workspace-shell__header-inner">
				<Sidebar.Trigger />
				<Separator orientation="vertical" class="workspace-shell__separator" />
				<div class="workspace-shell__heading">
					<p class="workspace-shell__eyebrow">{eyebrow}</p>
					<h1 class="workspace-shell__title">{title}</h1>
				</div>
			</div>
		</header>

		<div class={`bench-page ${pageClass}`.trim()}>
			{@render children?.()}
		</div>
	</Sidebar.Inset>
</Sidebar.Provider>
