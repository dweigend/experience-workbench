<script lang="ts">
  import * as Card from "$lib/components/ui/card";
</script>

<Card.Root class="h-full overflow-hidden">
  <Card.Header class="border-b">
    <Card.Title>Live preview</Card.Title>
    <Card.Description>
      Large preview area for the future embedded flight renderer.
    </Card.Description>
  </Card.Header>
  <Card.Content class="h-[calc(100%-5.5rem)] p-4">
    <div
      class="flex h-full min-h-[34rem] items-center justify-center rounded-xl border border-dashed bg-muted/20"
    >
      <p class="bench-text">Empty preview stage.</p>
    </div>
  </Card.Content>
</Card.Root>
