<script lang="ts">
import * as Card from "$lib/components/ui/card";
import { Separator } from "$lib/components/ui/separator";
import * as Tabs from "$lib/components/ui/tabs";
import type { ActionData, PageData } from "../../../routes/opencode/$types";
import OpencodeCostsTab from "./opencode-costs-tab.svelte";
import OpencodeIntegrationsTab from "./opencode-integrations-tab.svelte";
import OpencodeModelsTab from "./opencode-models-tab.svelte";
import OpencodeOverviewTab from "./opencode-overview-tab.svelte";

let { data, form }: { data: PageData; form: ActionData } = $props();

let activeTab = $state("overview");

const modelDraft = $derived(form?.modelDraft ?? data.dashboard.settings.model);
const mcpDraft = $derived(form?.mcpDraft ?? data.dashboard.settings.mcp);
const pluginDraft = $derived(form?.pluginDraft ?? data.dashboard.settings.plugins);
const selectedModelId = $derived(form?.selectedModelId ?? modelDraft.modelId);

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
            <Tabs.Trigger value="models">Models</Tabs.Trigger>
            <Tabs.Trigger value="integrations">MCPs & Plugins</Tabs.Trigger>
            <Tabs.Trigger value="costs">Costs</Tabs.Trigger>
          </Tabs.List>
        </div>
        <Separator />

        <Tabs.Content value="overview" class="bench-stack">
          <OpencodeOverviewTab
            openrouterStatus={data.openrouterStatus}
            opencodeStatus={data.opencodeStatus}
            {selectedModelId}
            {form}
          />
        </Tabs.Content>

        <Tabs.Content value="models" class="bench-stack">
          {#key modelDraft}
            <OpencodeModelsTab
              models={data.dashboard.models}
              initialModel={modelDraft}
              {form}
            />
          {/key}
        </Tabs.Content>

        <Tabs.Content value="integrations" class="bench-stack">
          {#key mcpDraft}
            {#key pluginDraft}
              <OpencodeIntegrationsTab
                integrations={data.dashboard.integrations}
                plugins={data.dashboard.plugins}
                initialMcp={mcpDraft}
                initialPlugin={pluginDraft}
                {form}
              />
            {/key}
          {/key}
        </Tabs.Content>

        <Tabs.Content value="costs" class="bench-stack">
          <OpencodeCostsTab
            usageSummary={data.dashboard.usageSummary}
            modelCostBreakdown={data.dashboard.modelCostBreakdown}
          />
        </Tabs.Content>
      </Tabs.Root>
    </Card.Content>
  </Card.Root>
</section>
