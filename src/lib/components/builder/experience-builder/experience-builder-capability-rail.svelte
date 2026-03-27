<script lang="ts">
	import AudioWaveformIcon from "@lucide/svelte/icons/audio-waveform";
	import BoxIcon from "@lucide/svelte/icons/box";
	import CloudIcon from "@lucide/svelte/icons/cloud";
	import FileCode2Icon from "@lucide/svelte/icons/file-code-2";
	import Gamepad2Icon from "@lucide/svelte/icons/gamepad-2";
	import MountainIcon from "@lucide/svelte/icons/mountain";
	import OrbitIcon from "@lucide/svelte/icons/orbit";
	import PaletteIcon from "@lucide/svelte/icons/palette";
	import PlusIcon from "@lucide/svelte/icons/plus";
	import Settings2Icon from "@lucide/svelte/icons/settings-2";
	import SlidersHorizontalIcon from "@lucide/svelte/icons/sliders-horizontal";
	import SparklesIcon from "@lucide/svelte/icons/sparkles";
	import WandSparklesIcon from "@lucide/svelte/icons/wand-sparkles";
	import { Button } from "$lib/components/ui/button";
	import * as Card from "$lib/components/ui/card";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import { ScrollArea } from "$lib/components/ui/scroll-area";
	import type {
		BuilderExperience,
		ExperienceBuilderData,
		ExperienceBuilderForm,
	} from "./experience-builder.types";

	interface Props {
		data: ExperienceBuilderData;
		form: ExperienceBuilderForm;
		selectedExperienceId: string;
		selectedModuleId: string;
		selectedExperience: BuilderExperience | undefined;
	}

	let {
		data,
		form,
		selectedExperienceId = $bindable(),
		selectedModuleId = $bindable(),
		selectedExperience,
	}: Props = $props();

	const moduleIconById = {
		agents: OrbitIcon,
		audio: AudioWaveformIcon,
		environment: CloudIcon,
		input: WandSparklesIcon,
		interactions: SparklesIcon,
		manifest: FileCode2Icon,
		parameters: SlidersHorizontalIcon,
		player: Gamepad2Icon,
		postfx: SparklesIcon,
		settings: Settings2Icon,
		shaders: PaletteIcon,
		state: BoxIcon,
		timeline: OrbitIcon,
		ui: BoxIcon,
		world: MountainIcon,
	} as const;

	function getModuleIcon(moduleId: string) {
		return moduleIconById[moduleId as keyof typeof moduleIconById] ?? FileCode2Icon;
	}
</script>

<Card.Root class="h-full">
	<Card.Header class="space-y-4 border-b">
		<div class="space-y-2">
			<Card.Description>Experience</Card.Description>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button {...props} class="w-full justify-between" type="button" variant="outline">
							{selectedExperience?.name ?? "Select experience"}
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="start" class="min-w-64">
					<DropdownMenu.RadioGroup bind:value={selectedExperienceId}>
						{#each data.experiences as experience (experience.id)}
							<DropdownMenu.RadioItem value={experience.id}>
								{experience.name}
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>

		<div class="space-y-1">
			<Card.Title>{selectedExperience?.structure ?? "Builder"}</Card.Title>
			<Card.Description>
				{selectedExperience
					? `${selectedExperience.modules.length} capabilities available`
					: "Choose an experience to inspect its builder modules."}
			</Card.Description>
		</div>
	</Card.Header>

	<Card.Content class="flex h-[calc(100%-8.75rem)] flex-col p-0">
		<ScrollArea class="min-h-0 flex-1">
			<div class="grid gap-2 p-3">
				{#each selectedExperience?.modules ?? [] as module (module.id)}
					{@const ModuleIcon = getModuleIcon(module.id)}
					<Button
						class="h-auto justify-start gap-3 px-3 py-3 text-left"
						onclick={() => {
							selectedModuleId = module.id;
						}}
						type="button"
						variant={module.id === selectedModuleId ? "default" : "ghost"}
					>
						<ModuleIcon />
						<span class="min-w-0 flex-1">
							<span class="block truncate">{module.title}</span>
							<span class="block text-xs opacity-70">{module.fileName}</span>
						</span>
					</Button>
				{/each}
			</div>
		</ScrollArea>

		<div class="border-t p-3">
			<div class="flex items-center justify-between gap-2">
				<div class="space-y-1">
					<p class="bench-label">Extensions</p>
					<p class="bench-text">Known modules only</p>
				</div>

				{#if selectedExperience?.addableModules.length}
					<DropdownMenu.Root>
						<DropdownMenu.Trigger>
							{#snippet child({ props })}
								<Button {...props} size="icon-sm" type="button" variant="outline">
									<PlusIcon />
								</Button>
							{/snippet}
						</DropdownMenu.Trigger>
						<DropdownMenu.Content align="end">
							{#each selectedExperience.addableModules as module (module.id)}
								<form method="POST" action="?/addModule">
									<input type="hidden" name="experienceId" value={selectedExperienceId} />
									<input type="hidden" name="moduleId" value={module.id} />
									<button
										class="focus:bg-accent focus:text-accent-foreground flex w-full cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm outline-hidden"
										type="submit"
									>
										{module.title}
									</button>
								</form>
							{/each}
						</DropdownMenu.Content>
					</DropdownMenu.Root>
				{:else}
					<Button disabled size="icon-sm" type="button" variant="outline">
						<PlusIcon />
					</Button>
				{/if}
			</div>

			{#if form?.moduleMessage}
				<p class="bench-text bench-text--success mt-2">{form.moduleMessage}</p>
			{/if}
			{#if form?.moduleError}
				<p class="bench-text bench-text--error mt-2">{form.moduleError}</p>
			{/if}
		</div>
	</Card.Content>
</Card.Root>
