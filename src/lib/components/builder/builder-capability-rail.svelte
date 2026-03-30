<script lang="ts">
import AudioWaveformIcon from "@lucide/svelte/icons/audio-waveform";
import BoxIcon from "@lucide/svelte/icons/box";
import FileCode2Icon from "@lucide/svelte/icons/file-code-2";
import FilesIcon from "@lucide/svelte/icons/files";
import FolderCogIcon from "@lucide/svelte/icons/folder-cog";
import GlobeIcon from "@lucide/svelte/icons/globe";
import PaletteIcon from "@lucide/svelte/icons/palette";
import Settings2Icon from "@lucide/svelte/icons/settings-2";
import SlidersHorizontalIcon from "@lucide/svelte/icons/sliders-horizontal";
import SparklesIcon from "@lucide/svelte/icons/sparkles";
import WandSparklesIcon from "@lucide/svelte/icons/wand-sparkles";
import type { Component } from "svelte";
import { Button } from "$lib/components/ui/button";
import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
import * as Tooltip from "$lib/components/ui/tooltip";
import BuilderCreateExperienceDialog from "./builder-create-experience-dialog.svelte";
import BuilderSideRail from "./builder-side-rail.svelte";
import type { BuilderExperience, BuilderModule } from "./builder.types";

let {
	advancedModules,
	experiences,
	primaryModules,
	secondaryModules,
	selectedExperienceId,
	selectedModuleId,
	experienceId,
}: {
	advancedModules: BuilderModule[];
	experiences: BuilderExperience[];
	primaryModules: BuilderModule[];
	secondaryModules: BuilderModule[];
	selectedExperienceId: string;
	selectedModuleId: string;
	experienceId: string;
} = $props();

const capabilityIcons: Partial<Record<BuilderModule["id"], Component>> = {
	atmosphere: SlidersHorizontalIcon,
	effects: WandSparklesIcon,
	lights: SparklesIcon,
	manifest: FileCode2Icon,
	materials: PaletteIcon,
	objects: BoxIcon,
	sky: SparklesIcon,
	sounds: AudioWaveformIcon,
	state: Settings2Icon,
	terrain: GlobeIcon,
};

function getModuleHref(moduleId: string): string {
	const searchParams = new URLSearchParams({
		experience: experienceId,
		module: moduleId,
	});

	return `/builder?${searchParams.toString()}`;
}

function getModuleIcon(module: BuilderModule): Component {
	return capabilityIcons[module.id] ?? FileCode2Icon;
}

function navigateToModule(moduleId: string): void {
	location.href = getModuleHref(moduleId);
}
</script>

<BuilderSideRail>
	<BuilderCreateExperienceDialog
		{experiences}
		selectedExperienceId={selectedExperienceId}
	/>

	{#each primaryModules as module (module.id)}
		{@const Icon = getModuleIcon(module)}
		<Tooltip.Root>
			<Tooltip.Trigger>
				{#snippet child({ props })}
					<Button
						{...props}
						aria-label={module.title}
						class="rounded-xl"
						href={getModuleHref(module.id)}
						size="icon-lg"
						variant={module.id === selectedModuleId ? "default" : "outline"}
					>
						<Icon />
					</Button>
				{/snippet}
			</Tooltip.Trigger>
			<Tooltip.Content side="right">
				<p>{module.title}</p>
			</Tooltip.Content>
		</Tooltip.Root>
	{/each}

	{#if secondaryModules.length > 0}
		<Tooltip.Root>
			<Tooltip.Trigger>
				{#snippet child({ props })}
					<DropdownMenu.Root>
						<DropdownMenu.Trigger>
							{#snippet child({ props: triggerProps })}
								<Button
									{...props}
									{...triggerProps}
									aria-label="More builder files"
									class="rounded-xl"
									size="icon-lg"
									variant={secondaryModules.some((module) => module.id === selectedModuleId)
										? "default"
										: "outline"}
								>
									<FilesIcon />
								</Button>
							{/snippet}
						</DropdownMenu.Trigger>
						<DropdownMenu.Content align="start" side="right">
							{#each secondaryModules as module (module.id)}
								{@const Icon = getModuleIcon(module)}
								<DropdownMenu.Item onclick={() => navigateToModule(module.id)}>
									<Icon />
									<span>{module.title}</span>
								</DropdownMenu.Item>
							{/each}
						</DropdownMenu.Content>
					</DropdownMenu.Root>
				{/snippet}
			</Tooltip.Trigger>
			<Tooltip.Content side="right">
				<p>More files</p>
			</Tooltip.Content>
		</Tooltip.Root>
	{/if}

	{#if advancedModules.length > 0}
		<Tooltip.Root>
			<Tooltip.Trigger>
				{#snippet child({ props })}
					<DropdownMenu.Root>
						<DropdownMenu.Trigger>
							{#snippet child({ props: triggerProps })}
								<Button
									{...props}
									{...triggerProps}
									aria-label="Advanced builder files"
									class="rounded-xl"
									size="icon-lg"
									variant={advancedModules.some((module) => module.id === selectedModuleId)
										? "default"
										: "outline"}
								>
									<FolderCogIcon />
								</Button>
							{/snippet}
						</DropdownMenu.Trigger>
						<DropdownMenu.Content align="start" side="right">
							{#each advancedModules as module (module.id)}
								{@const Icon = getModuleIcon(module)}
								<DropdownMenu.Item onclick={() => navigateToModule(module.id)}>
									<Icon />
									<span>{module.title}</span>
								</DropdownMenu.Item>
							{/each}
						</DropdownMenu.Content>
					</DropdownMenu.Root>
				{/snippet}
			</Tooltip.Trigger>
			<Tooltip.Content side="right">
				<p>Advanced files</p>
			</Tooltip.Content>
		</Tooltip.Root>
	{/if}
</BuilderSideRail>
