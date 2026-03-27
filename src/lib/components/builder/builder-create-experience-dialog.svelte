<script lang="ts">
import PlusIcon from "@lucide/svelte/icons/plus";
import { Button } from "$lib/components/ui/button";
import * as Dialog from "$lib/components/ui/dialog";
import { Input } from "$lib/components/ui/input";
import { Label } from "$lib/components/ui/label";
import { Textarea } from "$lib/components/ui/textarea";
import * as Tooltip from "$lib/components/ui/tooltip";

let open = $state(false);
</script>

<Dialog.Root bind:open>
  <Tooltip.Root>
    <Tooltip.Trigger>
      {#snippet child({ props })}
        <Button
          {...props}
          aria-label="Add new experience"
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
      <p>Add new experience</p>
    </Tooltip.Content>
  </Tooltip.Root>

  <Dialog.Content class="bench-builder-dialog" showCloseButton={false}>
    <Dialog.Header class="bench-builder-dialog__header">
      <Dialog.Title>Create New Experience</Dialog.Title>
      <Dialog.Description>
        Define the name and the initial concept before the scaffold is drafted.
      </Dialog.Description>
    </Dialog.Header>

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
  </Dialog.Content>
</Dialog.Root>
