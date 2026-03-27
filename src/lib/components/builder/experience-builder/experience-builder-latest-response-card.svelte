<script lang="ts">
	import * as Card from "$lib/components/ui/card";
	import type { ExperienceBuilderForm } from "./experience-builder.types";

	interface Props {
		form: ExperienceBuilderForm;
	}

	let { form }: Props = $props();
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>Latest response</Card.Title>
		<Card.Description>Antwort und Dateidiff der letzten Builder-Anfrage.</Card.Description>
	</Card.Header>
	<Card.Content class="bench-stack">
		<output class="bench-response">
			{form?.answer ?? "Noch kein Builder-Edit ausgeführt."}
		</output>

		{#if form?.responseModelID}
			<p class="bench-text">
				Model {form.responseModelID}
				{#if form?.responseCost != null}
					· Cost ${form.responseCost.toFixed(4)}
				{/if}
			</p>
		{/if}

		{#if form?.changedFiles?.length}
			<ul class="bench-text">
				{#each form.changedFiles as file (file)}
					<li>{file}</li>
				{/each}
			</ul>
		{/if}
	</Card.Content>
</Card.Root>
