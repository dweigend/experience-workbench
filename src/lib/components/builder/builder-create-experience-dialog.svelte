<script lang="ts">
import PlusIcon from "@lucide/svelte/icons/plus";
import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
import { Badge } from "$lib/components/ui/badge";
import { Button } from "$lib/components/ui/button";
import * as Dialog from "$lib/components/ui/dialog";
import { Input } from "$lib/components/ui/input";
import { Label } from "$lib/components/ui/label";
import { Separator } from "$lib/components/ui/separator";
import { Textarea } from "$lib/components/ui/textarea";
import * as Tooltip from "$lib/components/ui/tooltip";
import type { BuilderExperience } from "./builder.types";

let {
	experiences,
	selectedExperienceId,
}: {
	experiences: BuilderExperience[];
	selectedExperienceId: string;
} = $props();
let open = $state(false);

function getExperienceHref(experience: BuilderExperience): string {
	const searchParams = new URLSearchParams({
		experience: experience.id,
	});

	if (experience.modules[0]?.id) {
		searchParams.set("module", experience.modules[0].id);
	}

	return `/builder?${searchParams.toString()}`;
}
</script>

<Dialog.Root bind:open>
  <Tooltip.Root>
    <Tooltip.Trigger>
      {#snippet child({ props })}
        <Button
          {...props}
          aria-label="Open or create experience"
          class="size-10 rounded-xl border-transparent bg-[var(--success)] text-[var(--bg)] shadow-sm hover:bg-[color-mix(in_oklab,var(--success)_88%,black)]"
          onclick={() => {
            open = true;
          }}
          size="icon"
          type="button"
          variant="default"
        >
          <PlusIcon />
        </Button>
      {/snippet}
    </Tooltip.Trigger>
    <Tooltip.Content side="right">
      <p>Open or create experience</p>
    </Tooltip.Content>
  </Tooltip.Root>

  <Dialog.Content class="bench-builder-dialog" showCloseButton={false}>
    <Dialog.Header class="bench-builder-dialog__header">
      <Dialog.Title>Open Or Create Experience</Dialog.Title>
      <Dialog.Description>
        Load an existing workspace target or scaffold a new one from the builder template.
      </Dialog.Description>
    </Dialog.Header>

    <div class="bench-builder-dialog__stack">
      <section class="bench-builder-dialog__section">
        <div class="bench-builder-dialog__section-copy">
          <span class="bench-builder-code__encoding">Open existing</span>
          <p class="bench-builder-dialog__section-title">Load an existing experience</p>
        </div>

        {#if experiences.length}
          <div class="bench-builder-dialog__experience-list">
            {#each experiences as experience (experience.id)}
              <a class="bench-builder-dialog__experience-item" href={getExperienceHref(experience)}>
                <span class="bench-builder-dialog__experience-copy">
                  <span class="bench-builder-dialog__experience-name">
                    {experience.name}
                  </span>
                  <span class="bench-builder-dialog__experience-meta">
                    {experience.modules.length
                      ? `${experience.modules.length} builder module${experience.modules.length === 1 ? "" : "s"}`
                      : "No detected builder modules"}
                  </span>
                </span>

                {#if experience.id === selectedExperienceId}
                  <Badge variant="secondary">Current</Badge>
                {/if}

                <ArrowRightIcon />
              </a>
            {/each}
          </div>
        {:else}
          <p class="bench-text">No experiences are available yet.</p>
        {/if}
      </section>

      <Separator />

      <section class="bench-builder-dialog__section">
        <div class="bench-builder-dialog__section-copy">
          <span class="bench-builder-code__encoding">Create new</span>
          <p class="bench-builder-dialog__section-title">Scaffold a new experience</p>
        </div>

        <form method="POST" action="?/createExperience" class="bench-builder-dialog__form">
          <div class="bench-builder-dialog__field">
            <Label for="builder-create-title">Name</Label>
            <Input
              id="builder-create-title"
              name="title"
              placeholder="Crystal Garden"
              required
            />
          </div>

          <div class="bench-builder-dialog__field">
            <Label for="builder-create-description">Description</Label>
            <Textarea
              id="builder-create-description"
              name="description"
              placeholder="Atmospheric flight through glowing fog, floating shards, and reflective terrain."
              rows={4}
            />
          </div>

          <Dialog.Footer class="bench-builder-dialog__footer">
            <Dialog.Close>
              {#snippet child({ props })}
                <Button {...props} type="button" variant="outline">Cancel</Button>
              {/snippet}
            </Dialog.Close>

            <Button type="submit">Create experience</Button>
          </Dialog.Footer>
        </form>
      </section>
    </div>
  </Dialog.Content>
</Dialog.Root>
