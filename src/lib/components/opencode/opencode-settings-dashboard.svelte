<script lang="ts">
  import { Separator } from "$lib/components/ui/separator";
  import * as Tabs from "$lib/components/ui/tabs";
  import { toInputValue } from "$lib/opencode/format";
  import type { ActionData, PageData } from "../../../routes/opencode/$types";
  import OpencodeCostsTab from "./opencode-costs-tab.svelte";
  import OpencodeIntegrationsTab from "./opencode-integrations-tab.svelte";
  import OpencodeModelsTab from "./opencode-models-tab.svelte";
  import OpencodeOverviewTab from "./opencode-overview-tab.svelte";

  let { data, form }: { data: PageData; form: ActionData } = $props();

  let activeTab = $state("overview");

  let model = $state({
    selectedModelId: "",
    temperature: "",
    topP: "",
    topK: "",
    maxTokens: "",
    frequencyPenalty: "",
    presencePenalty: "",
    repetitionPenalty: "",
    seed: "",
    reasoningMaxTokens: "",
    jsonSchema: "",
    responseFormat: "text",
    requireParameters: true,
    toolsEnabled: true,
    reasoningEnabled: false,
  });

  let mcp = $state({
    serverName: "",
    command: "",
    environmentJson: "",
    timeoutMs: "",
    enabled: false,
    autoConnect: false,
  });

  let plugin = $state({
    preset: "",
    toolCalls: false,
    structuredOutput: false,
    reasoning: false,
    costGuards: false,
  });

  let lastModelSnapshot = $state("");
  let lastMcpSnapshot = $state("");
  let lastPluginSnapshot = $state("");

  $effect(() => {
    const nextTab = form?.activeTab;
    if (nextTab && nextTab !== activeTab) activeTab = nextTab;
  });

  $effect(() => {
    const draft = form?.modelDraft ?? data.dashboard.settings.model;
    const snapshot = JSON.stringify(draft);
    if (snapshot === lastModelSnapshot) return;

    model.selectedModelId = draft.modelId;
    model.temperature = toInputValue(draft.temperature);
    model.topP = toInputValue(draft.topP);
    model.topK = toInputValue(draft.topK);
    model.maxTokens = toInputValue(draft.maxTokens);
    model.frequencyPenalty = toInputValue(draft.frequencyPenalty);
    model.presencePenalty = toInputValue(draft.presencePenalty);
    model.repetitionPenalty = toInputValue(draft.repetitionPenalty);
    model.seed = toInputValue(draft.seed);
    model.reasoningMaxTokens = toInputValue(draft.reasoningMaxTokens);
    model.jsonSchema = draft.jsonSchema;
    model.responseFormat = draft.responseFormat;
    model.requireParameters = draft.requireParameters;
    model.toolsEnabled = draft.toolsEnabled;
    model.reasoningEnabled = draft.reasoningEnabled;
    lastModelSnapshot = snapshot;
  });

  $effect(() => {
    const draft = form?.mcpDraft ?? data.dashboard.settings.mcp;
    const snapshot = JSON.stringify(draft);
    if (snapshot === lastMcpSnapshot) return;

    mcp.serverName = draft.serverName;
    mcp.command = draft.command;
    mcp.environmentJson = draft.environmentJson;
    mcp.timeoutMs = toInputValue(draft.timeoutMs);
    mcp.enabled = draft.enabled;
    mcp.autoConnect = draft.autoConnect;
    lastMcpSnapshot = snapshot;
  });

  $effect(() => {
    const draft = form?.pluginDraft ?? data.dashboard.settings.plugins;
    const snapshot = JSON.stringify(draft);
    if (snapshot === lastPluginSnapshot) return;

    plugin.preset = draft.preset;
    plugin.toolCalls = draft.toolCalls;
    plugin.structuredOutput = draft.structuredOutput;
    plugin.reasoning = draft.reasoning;
    plugin.costGuards = draft.costGuards;
    lastPluginSnapshot = snapshot;
  });
</script>

<section class="opencode-settings">
  <section class="opencode-settings__surface">
    <Tabs.Root bind:value={activeTab} class="opencode-settings__tabs">
      <div class="opencode-settings__toolbar">
        <Tabs.List class="opencode-settings__tab-list">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="models">Models</Tabs.Trigger>
          <Tabs.Trigger value="integrations">MCPs & Plugins</Tabs.Trigger>
          <Tabs.Trigger value="costs">Costs</Tabs.Trigger>
        </Tabs.List>
      </div>
      <Separator />

      <Tabs.Content value="overview" class="opencode-settings__tab-panel">
        <OpencodeOverviewTab
          openrouterStatus={data.openrouterStatus}
          opencodeStatus={data.opencodeStatus}
          selectedModelId={model.selectedModelId}
          {form}
        />
      </Tabs.Content>

      <Tabs.Content value="models" class="opencode-settings__tab-panel">
        <OpencodeModelsTab models={data.dashboard.models} {model} {form} />
      </Tabs.Content>

      <Tabs.Content value="integrations" class="opencode-settings__tab-panel">
        <OpencodeIntegrationsTab
          integrations={data.dashboard.integrations}
          plugins={data.dashboard.plugins}
          {mcp}
          {plugin}
          {form}
        />
      </Tabs.Content>

      <Tabs.Content value="costs" class="opencode-settings__tab-panel">
        <OpencodeCostsTab
          usageSummary={data.dashboard.usageSummary}
          modelCostBreakdown={data.dashboard.modelCostBreakdown}
        />
      </Tabs.Content>
    </Tabs.Root>
  </section>
</section>
