<script lang="ts">
  import * as Card from "$lib/components/ui/card";
  import * as Tabs from "$lib/components/ui/tabs";
  import type { ActionData, PageData } from "../../../routes/opencode/$types";
  import OpencodeBuilderTab from "./opencode-builder-tab.svelte";
  import OpencodeOverviewTab from "./opencode-overview-tab.svelte";

  let { data, form }: { data: PageData; form: ActionData } = $props();

  let activeTab = $state("overview");

  const builderDraft = $derived(
    form?.builderDraft ?? data.dashboard.settings.builder,
  );
  const selectedModelId = $derived(
    form?.selectedModelId ?? data.dashboard.settings.model.modelId,
  );

  $effect(() => {
    const nextTab = form?.activeTab;
    if (nextTab && nextTab !== activeTab) activeTab = nextTab;
  });
</script>

<section class="bench-stack">
  <Card.Root>
    <Card.Content class="bench-stack">
      <Tabs.Root bind:value={activeTab} class="bench-stack">
        <div class="bench-row">
          <Tabs.List class="bench-tab-list">
            <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
            <Tabs.Trigger value="builder">Builder</Tabs.Trigger>
          </Tabs.List>
        </div>

        <Tabs.Content value="overview" class="bench-stack">
          <OpencodeOverviewTab
            openrouterStatus={data.openrouterStatus}
            opencodeStatus={data.opencodeStatus}
            {selectedModelId}
            {form}
          />
        </Tabs.Content>

        <Tabs.Content value="builder" class="bench-stack">
          {#key `${selectedModelId}:${builderDraft.validationMode}:${builderDraft.autoCheckpoint}:${builderDraft.extraReferenceFiles.join(",")}`}
            <OpencodeBuilderTab
              models={data.dashboard.models}
              initialBuilder={builderDraft}
              initialModelId={selectedModelId}
              {form}
            />
          {/key}
        </Tabs.Content>
      </Tabs.Root>
    </Card.Content>
  </Card.Root>
</section>
