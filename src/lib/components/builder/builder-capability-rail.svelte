<script lang="ts">
  import * as Card from "$lib/components/ui/card";
</script>

<Card.Root class="h-full">
  <Card.Header class="border-b">
    <div class="space-y-1">
      <Card.Title>Capabilities</Card.Title>
      <Card.Description>Left rail workspace area.</Card.Description>
    </div>
  </Card.Header>

  <Card.Content class="h-[calc(100%-5.5rem)] p-4">
    <div
      class="flex h-full min-h-[34rem] items-center justify-center rounded-xl border border-dashed bg-muted/20"
    >
      <p class="bench-text">Empty capability rail stage.</p>
    </div>
  </Card.Content>
</Card.Root>
