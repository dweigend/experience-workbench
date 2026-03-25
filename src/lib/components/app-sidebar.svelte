<script lang="ts">
import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
import BoxIcon from "@lucide/svelte/icons/box";
import CompassIcon from "@lucide/svelte/icons/compass";
import SparklesIcon from "@lucide/svelte/icons/sparkles";
import { Collapsible as CollapsiblePrimitive } from "bits-ui";
import * as Sidebar from "$lib/components/ui/sidebar";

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
	navigationItems,
	experiences,
}: {
	navigationItems: NavigationItem[];
	experiences: ExperienceItem[];
} = $props();
</script>

<Sidebar.Root collapsible="icon">
	<Sidebar.Header>
		<Sidebar.Menu>
			<Sidebar.MenuItem>
				<Sidebar.MenuButton size="lg" class="app-sidebar__brand" tooltipContent="Experience Bench">
					<div class="app-sidebar__brand-mark">
						<SparklesIcon />
					</div>
					<div class="app-sidebar__brand-copy">
						<span class="app-sidebar__brand-title">Experience Bench</span>
						<span class="app-sidebar__brand-subtitle">Creative coding workspace</span>
					</div>
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
		</Sidebar.Menu>
	</Sidebar.Header>

	<Sidebar.Content>
		<Sidebar.Group>
			<Sidebar.GroupLabel>Platform</Sidebar.GroupLabel>
			<Sidebar.GroupContent>
				<Sidebar.Menu>
					{#each navigationItems as item (item.title)}
						<Sidebar.MenuItem>
							<Sidebar.MenuButton isActive={item.isActive} tooltipContent={item.title}>
								{#snippet child({ props })}
									<a href={item.href} {...props}>
										<item.icon />
										<span>{item.title}</span>
									</a>
								{/snippet}
							</Sidebar.MenuButton>
						</Sidebar.MenuItem>
					{/each}
				</Sidebar.Menu>
			</Sidebar.GroupContent>
		</Sidebar.Group>

		<CollapsiblePrimitive.Root open class="group/collapsible">
			<Sidebar.Group>
				<Sidebar.GroupLabel>
					{#snippet child({ props })}
						<CollapsiblePrimitive.Trigger {...props}>
							Experiences
							<ChevronRightIcon
								class="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90"
							/>
						</CollapsiblePrimitive.Trigger>
					{/snippet}
				</Sidebar.GroupLabel>
				<CollapsiblePrimitive.Content>
					<Sidebar.GroupContent>
						<Sidebar.Menu>
							{#each experiences as experience (experience.id)}
								<Sidebar.MenuItem>
									<Sidebar.MenuButton tooltipContent={experience.name}>
										{#snippet child({ props })}
											<a href={`/play/${experience.id}`} {...props}>
												<BoxIcon />
												<span>{experience.name}</span>
											</a>
										{/snippet}
									</Sidebar.MenuButton>
								</Sidebar.MenuItem>
							{/each}
						</Sidebar.Menu>
					</Sidebar.GroupContent>
				</CollapsiblePrimitive.Content>
			</Sidebar.Group>
		</CollapsiblePrimitive.Root>
	</Sidebar.Content>

	<Sidebar.Rail />
</Sidebar.Root>
