<script lang="ts">
	import AudioWaveformIcon from "@lucide/svelte/icons/audio-waveform";
	import GlobeIcon from "@lucide/svelte/icons/globe";
	import OrbitIcon from "@lucide/svelte/icons/orbit";
	import PlusIcon from "@lucide/svelte/icons/plus";
	import UserRoundIcon from "@lucide/svelte/icons/user-round";
	import { Button } from "$lib/components/ui/button";
	import * as Card from "$lib/components/ui/card";
	import * as Tooltip from "$lib/components/ui/tooltip";

	const capabilityItems = [
		{ id: "world", label: "World", icon: GlobeIcon },
		{ id: "player", label: "Player", icon: UserRoundIcon },
		{ id: "interactions", label: "Interactions", icon: OrbitIcon },
		{ id: "audio", label: "Audio", icon: AudioWaveformIcon },
	];
</script>

<Card.Root class="h-full overflow-hidden">
	<Card.Content class="flex h-full min-h-[46rem] flex-col p-0">
		<div class="flex items-center justify-center border-b p-3">
			<Tooltip.Root>
				<Tooltip.Trigger>
					{#snippet child({ props })}
						<Button
							{...props}
							aria-label="Add capability"
							class="size-14 rounded-2xl"
							size="icon-lg"
							type="button"
							variant="outline"
						>
							<PlusIcon />
						</Button>
					{/snippet}
				</Tooltip.Trigger>
				<Tooltip.Content side="right">
					<p>Add capability</p>
				</Tooltip.Content>
			</Tooltip.Root>
		</div>

		<div class="flex flex-1 flex-col items-center gap-6 p-4">
			{#each capabilityItems as item (item.id)}
				<Tooltip.Root>
					<Tooltip.Trigger>
						{#snippet child({ props })}
							<Button
								{...props}
								aria-label={item.label}
								class="size-18 rounded-[1.75rem]"
								size="icon-lg"
								type="button"
								variant="outline"
							>
								<item.icon />
							</Button>
						{/snippet}
					</Tooltip.Trigger>
					<Tooltip.Content side="right">
						<p>{item.label}</p>
					</Tooltip.Content>
				</Tooltip.Root>
			{/each}

			<div class="mt-auto">
				<Tooltip.Root>
					<Tooltip.Trigger>
						{#snippet child({ props })}
							<Button
								{...props}
								aria-label="Add module"
								class="size-18 rounded-[1.75rem]"
								size="icon-lg"
								type="button"
								variant="outline"
							>
								<PlusIcon />
							</Button>
						{/snippet}
					</Tooltip.Trigger>
					<Tooltip.Content side="right">
						<p>Add module</p>
					</Tooltip.Content>
				</Tooltip.Root>
			</div>
		</div>
	</Card.Content>
</Card.Root>
