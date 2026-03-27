<script lang="ts">
	import * as Card from "$lib/components/ui/card";
	import type { BuilderExperience, ExperienceBuilderData } from "./experience-builder.types";

	interface Props {
		data: ExperienceBuilderData;
		selectedExperience: BuilderExperience | undefined;
	}

	let { data, selectedExperience }: Props = $props();
</script>

<div class="bench-grid">
	<Card.Root size="sm">
		<Card.Header>
			<Card.Description>Runtime</Card.Description>
			<Card.Title>{data.opencodeStatus.ready ? "Ready" : "Unavailable"}</Card.Title>
		</Card.Header>
		<Card.Content>
			<p class="bench-text">
				{#if data.opencodeStatus.ready}
					{data.opencodeStatus.url} · {data.opencodeStatus.sessionCount} sessions
				{:else}
					{data.opencodeStatus.error}
				{/if}
			</p>
		</Card.Content>
	</Card.Root>

	<Card.Root size="sm">
		<Card.Header>
			<Card.Description>Provider</Card.Description>
			<Card.Title>{data.openrouterStatus.state === "valid" ? "Connected" : "Blocked"}</Card.Title>
		</Card.Header>
		<Card.Content>
			<p class="bench-text">{data.openrouterStatus.message}</p>
		</Card.Content>
	</Card.Root>

	<Card.Root size="sm">
		<Card.Header>
			<Card.Description>Model</Card.Description>
			<Card.Title>{data.defaultModelId}</Card.Title>
		</Card.Header>
		<Card.Content>
			<p class="bench-text">Die Builder-Edits laufen über das konfigurierte OpenCode-Modell.</p>
		</Card.Content>
	</Card.Root>

	<Card.Root size="sm">
		<Card.Header>
			<Card.Description>Structure</Card.Description>
			<Card.Title>{selectedExperience?.structure ?? "Unknown"}</Card.Title>
		</Card.Header>
		<Card.Content>
			<p class="bench-text">
				{#if selectedExperience}
					{selectedExperience.modules.length} Builder-Module erkannt.
				{:else}
					Noch keine Experience ausgewählt.
				{/if}
			</p>
		</Card.Content>
	</Card.Root>
</div>
