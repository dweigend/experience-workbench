<script lang="ts">
	import WandSparklesIcon from "@lucide/svelte/icons/wand-sparkles";
	import { Button } from "$lib/components/ui/button";
	import * as Card from "$lib/components/ui/card";
	import { Textarea } from "$lib/components/ui/textarea";
	import type { ExperienceBuilderData, ExperienceBuilderForm } from "./experience-builder.types";

	interface Props {
		data: ExperienceBuilderData;
		form: ExperienceBuilderForm;
		selectedExperienceId: string;
		selectedModuleId: string;
	}

	let { data, form, selectedExperienceId, selectedModuleId }: Props = $props();
</script>

<Card.Root>
	<Card.Header>
		<div class="bench-row">
			<WandSparklesIcon />
			<div>
				<Card.Title>Module prompt</Card.Title>
				<Card.Description>
					Der Prompt wird auf genau eine bekannte Builder-Datei begrenzt.
				</Card.Description>
			</div>
		</div>
	</Card.Header>
	<Card.Content>
		<form method="POST" action="?/editModule" class="bench-stack">
			<input type="hidden" name="experienceId" value={selectedExperienceId} />
			<input type="hidden" name="moduleId" value={selectedModuleId} />

			<div class="bench-stack">
				<span class="bench-label">Prompt</span>
				<Textarea
					name="prompt"
					placeholder="Describe the exact change you want in the selected builder module."
					value={form?.prompt ?? ""}
				/>
			</div>

			<div class="bench-row">
				<Button disabled={data.openrouterStatus.state !== "valid"} type="submit">
					<WandSparklesIcon />
					Edit module
				</Button>
				{#if data.openrouterStatus.state !== "valid"}
					<p class="bench-text">
						OpenCode ist blockiert, bis ein gültiger OpenRouter-Key gespeichert ist.
					</p>
				{/if}
				{#if form?.error}
					<p class="bench-text bench-text--error">{form.error}</p>
				{/if}
			</div>
		</form>
	</Card.Content>
</Card.Root>
