<script lang="ts">
  import BuilderAgentPanel from "$lib/components/builder/builder-agent-panel.svelte";
  import BuilderCapabilityRail from "$lib/components/builder/builder-capability-rail.svelte";
  import BuilderPreviewPane from "$lib/components/builder/builder-preview-pane.svelte";
  import * as Resizable from "$lib/components/ui/resizable";
</script>

<svelte:head>
  <title>Experience Builder</title>
</svelte:head>

<section class="bench-stack">
  <div class="flex gap-2">
    <div class="w-[3.75rem] shrink-0">
      <BuilderCapabilityRail />
    </div>

    <Resizable.PaneGroup
      class="min-h-[46rem] min-w-0 flex-1"
      direction="horizontal"
    >
      <Resizable.Pane defaultSize={48} minSize={30}>
        <BuilderAgentPanel />
      </Resizable.Pane>
      <Resizable.Handle
        class="mx-1 bg-transparent after:w-1 after:bg-transparent"
      />
      <Resizable.Pane defaultSize={52} minSize={28}>
        <BuilderPreviewPane />
      </Resizable.Pane>
    </Resizable.PaneGroup>
  </div>
</section>
