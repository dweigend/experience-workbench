<script lang="ts">
import AudioWaveformIcon from "@lucide/svelte/icons/audio-waveform";
import BoxIcon from "@lucide/svelte/icons/box";
import FileCode2Icon from "@lucide/svelte/icons/file-code-2";
import GlobeIcon from "@lucide/svelte/icons/globe";
import PaletteIcon from "@lucide/svelte/icons/palette";
import Settings2Icon from "@lucide/svelte/icons/settings-2";
import SlidersHorizontalIcon from "@lucide/svelte/icons/sliders-horizontal";
import SparklesIcon from "@lucide/svelte/icons/sparkles";
import WandSparklesIcon from "@lucide/svelte/icons/wand-sparkles";
import type { Component } from "svelte";
import { Button } from "$lib/components/ui/button";
import * as Tooltip from "$lib/components/ui/tooltip";
import BuilderCreateExperienceDialog from "./builder-create-experience-dialog.svelte";
import BuilderSideRail from "./builder-side-rail.svelte";
import type { BuilderExperience, BuilderModule } from "./builder.types";

let {
	advancedModules,
	experiences,
	visibleModules,
	selectedExperienceId,
	selectedModuleId,
	experienceId,
}: {
	advancedModules: BuilderModule[];
	experiences: BuilderExperience[];
	visibleModules: BuilderModule[];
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
</script>

<BuilderSideRail>
	<BuilderCreateExperienceDialog
		{experiences}
		selectedExperienceId={selectedExperienceId}
	/>

	{#each visibleModules as module (module.id)}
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

	{#if advancedModules.length > 0}
		<div class="bench-builder-side-rail__advanced">
			{#each advancedModules as module (module.id)}
				{@const Icon = getModuleIcon(module)}
				<Tooltip.Root>
					<Tooltip.Trigger>
						{#snippet child({ props })}
							<Button
								{...props}
								aria-label={`${module.title} advanced`}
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
						<p>{module.title} (advanced)</p>
					</Tooltip.Content>
				</Tooltip.Root>
			{/each}
		</div>
	{/if}
</BuilderSideRail>
