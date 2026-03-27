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
  <section class="rounded-xl border bg-card/40 p-2">
    <Resizable.PaneGroup class="min-h-[46rem]" direction="horizontal">
      <Resizable.Pane defaultSize={22} minSize={18}>
        <BuilderCapabilityRail />
      </Resizable.Pane>
      <Resizable.Handle withHandle />
      <Resizable.Pane defaultSize={38} minSize={30}>
        <BuilderAgentPanel />
      </Resizable.Pane>
      <Resizable.Handle withHandle />
      <Resizable.Pane defaultSize={40} minSize={28}>
        <BuilderPreviewPane />
      </Resizable.Pane>
    </Resizable.PaneGroup>
  </section>
</section>
