<script lang="ts">
	import FilePlus2Icon from "@lucide/svelte/icons/file-plus-2";
	import SparklesIcon from "@lucide/svelte/icons/sparkles";
	import { Button } from "$lib/components/ui/button";
	import * as Card from "$lib/components/ui/card";
	import { Input } from "$lib/components/ui/input";
	import type { ExperienceBuilderForm } from "./experience-builder.types";

	interface Props {
		form: ExperienceBuilderForm;
	}

	let { form }: Props = $props();
</script>

<Card.Root>
	<Card.Header>
		<div class="bench-row">
			<FilePlus2Icon />
			<div>
				<Card.Title>Create experience</Card.Title>
				<Card.Description>
					Neue Experiences werden direkt mit dem Builder-Template scaffolded.
				</Card.Description>
			</div>
		</div>
	</Card.Header>
	<Card.Content>
		<form method="POST" action="?/createExperience" class="bench-stack">
			<div class="bench-grid">
				<div class="bench-stack">
					<span class="bench-label">Title</span>
					<Input name="title" placeholder="Crystal Garden" value={form?.title ?? ""} />
				</div>
				<div class="bench-stack">
					<span class="bench-label">Keywords</span>
					<Input
						name="keywords"
						placeholder="fog, prism, floating shards"
						value={form?.keywords ?? ""}
					/>
				</div>
			</div>

			<div class="bench-stack">
				<span class="bench-label">Author</span>
				<Input name="author" placeholder="ICAROS Lab" value={form?.author ?? ""} />
			</div>

			<div class="bench-row">
				<Button type="submit">
					<SparklesIcon />
					Create scaffold
				</Button>
				{#if form?.createExperienceError}
					<p class="bench-text bench-text--error">{form.createExperienceError}</p>
				{/if}
				{#if form?.createExperienceMessage}
					<p class="bench-text">{form.createExperienceMessage}</p>
				{/if}
			</div>
		</form>
	</Card.Content>
</Card.Root>
