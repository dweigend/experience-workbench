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
		<div class="flex flex-1 flex-col items-center gap-4 p-2">
			<form method="POST" action="?/createExperience">
				<input type="hidden" name="title" value="Untitled Experience" />
				<input type="hidden" name="keywords" value="" />
				<input type="hidden" name="author" value="" />
				<Tooltip.Root>
					<Tooltip.Trigger>
						{#snippet child({ props })}
							<Button
								{...props}
								aria-label="Add new experience"
								class="size-10 rounded-xl border-transparent bg-[var(--success)] text-[var(--bg)] shadow-sm hover:bg-[color-mix(in_oklab,var(--success)_88%,black)]"
								size="icon"
								type="submit"
								variant="default"
							>
								<PlusIcon />
							</Button>
						{/snippet}
					</Tooltip.Trigger>
					<Tooltip.Content side="right">
						<p>Add new experience</p>
					</Tooltip.Content>
				</Tooltip.Root>
			</form>

			{#each capabilityItems as item (item.id)}
				<Tooltip.Root>
					<Tooltip.Trigger>
						{#snippet child({ props })}
							<Button
								{...props}
								aria-label={item.label}
								class="size-10 rounded-xl"
								size="icon"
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

			<Tooltip.Root>
				<Tooltip.Trigger>
					{#snippet child({ props })}
						<Button
							{...props}
							aria-label="Add module"
							class="size-10 rounded-xl"
							size="icon"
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
	</Card.Content>
</Card.Root>
