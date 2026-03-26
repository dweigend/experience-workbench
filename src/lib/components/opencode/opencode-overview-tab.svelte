<script lang="ts">
  import ActivityIcon from "@lucide/svelte/icons/activity";
  import KeyRoundIcon from "@lucide/svelte/icons/key-round";
  import { Badge } from "$lib/components/ui/badge";
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import { Separator } from "$lib/components/ui/separator";
  import * as Table from "$lib/components/ui/table";
  import OpencodeSurface from "./opencode-surface.svelte";
  import OpencodeTableWrap from "./opencode-table-wrap.svelte";
  import { formatCurrency } from "$lib/opencode/format";
  import type { ActionData, PageData } from "../../../routes/opencode/$types";
  import type { BadgeVariant } from "$lib/components/ui/badge";

  interface Props {
    openrouterStatus: PageData["openrouterStatus"];
    opencodeStatus: PageData["opencodeStatus"];
    selectedModelId: string;
    form: ActionData;
  }

  let { openrouterStatus, opencodeStatus, selectedModelId, form }: Props =
    $props();

  const testResultBadge = $derived.by(() => {
    if (form?.testResponseModel && form?.testResponseCost != null) {
      return `${form.testResponseModel} · ${formatCurrency(form.testResponseCost)}`;
    }
    if (form?.testResponseModel) return form.testResponseModel;
    return "Smoke test available";
  });

  function getProviderBadgeVariant(
    state: PageData["openrouterStatus"]["state"],
  ): BadgeVariant {
    if (state === "valid") return "success";
    if (state === "missing" || state === "unreachable") return "warning";
    return "danger";
  }

  function getProviderLabel(state: PageData["openrouterStatus"]["state"]) {
    if (state === "valid") return "Connected";
    if (state === "missing") return "Missing key";
    if (state === "unreachable") return "Validation blocked";
    return "Needs attention";
  }

  function formatRuntimeStatus(): string {
    if (opencodeStatus.ready) return `Runtime on ${opencodeStatus.url}`;
    return `Runtime unavailable: ${opencodeStatus.error}`;
  }

  function getRuntimeBadgeVariant(): BadgeVariant {
    return opencodeStatus.ready ? "success" : "danger";
  }
</script>

<div class="opencode-settings__split-grid">
  <OpencodeSurface
    title="OpenRouter setup"
    description="Serverseitiger Key-Store fuer die lokale OpenCode-Instanz."
  >
    {#snippet icon()}
      <KeyRoundIcon />
    {/snippet}
    {#snippet aside()}
      <Badge variant={getProviderBadgeVariant(openrouterStatus.state)}>
        {getProviderLabel(openrouterStatus.state)}
      </Badge>
    {/snippet}
    <div class="opencode-settings__stack">
      <p class="opencode-settings__status-copy">{openrouterStatus.message}</p>
      {#if openrouterStatus.updatedAt}
        <p class="opencode-settings__meta">
          Last updated {openrouterStatus.updatedAt}
        </p>
      {/if}
    </div>
    <Separator />
    <form
      method="POST"
      action="?/saveOpenRouterApiKey"
      class="opencode-settings__form"
    >
      <div class="opencode-settings__field">
        <Label for="openrouter-api-key">OpenRouter API key</Label>
        <Input
          id="openrouter-api-key"
          name="openrouterApiKey"
          placeholder="sk-or-v1-..."
          type="password"
          value=""
        />
      </div>
      <div class="opencode-settings__button-row">
        <Button type="submit">Save API key</Button>
        <Badge variant="outline">Stored under `.local/opencode`</Badge>
      </div>
      {#if form?.credentialMessage}
        <p
          class="opencode-settings__feedback opencode-settings__feedback--success"
        >
          {form.credentialMessage}
        </p>
      {/if}
      {#if form?.credentialError}
        <p
          class="opencode-settings__feedback opencode-settings__feedback--error"
        >
          {form.credentialError}
        </p>
      {/if}
    </form>
  </OpencodeSurface>

  <OpencodeSurface
    title="Runtime health"
    description="Singleton-Status der projektlokalen OpenCode-Runtime."
  >
    {#snippet icon()}
      <ActivityIcon />
    {/snippet}
    {#snippet aside()}
      <Badge variant={getRuntimeBadgeVariant()}>
        {opencodeStatus.ready ? "Runtime ready" : "Runtime error"}
      </Badge>
    {/snippet}
    <p class="opencode-settings__status-copy">{formatRuntimeStatus()}</p>
    <OpencodeTableWrap>
      <Table.Root>
        <Table.Body>
          <Table.Row>
            <Table.Cell class="opencode-settings__cell-label"
              >Sessions</Table.Cell
            >
            <Table.Cell class="opencode-settings__cell-value">
              {opencodeStatus.sessionCount}
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell class="opencode-settings__cell-label">Host</Table.Cell>
            <Table.Cell class="opencode-settings__cell-value">
              {opencodeStatus.hostname}:{opencodeStatus.port}
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    </OpencodeTableWrap>
    <Separator />
    <form
      method="POST"
      action="?/testOpenRouter"
      class="opencode-settings__form"
    >
      <input type="hidden" name="modelId" value={selectedModelId} />
      <div class="opencode-settings__field">
        <Label for="openrouter-test-prompt">Connection smoke test</Label>
        <Input
          id="openrouter-test-prompt"
          name="testPrompt"
          placeholder="Return a short health check from the selected model."
          value={form?.testPrompt ?? ""}
        />
      </div>
      <div class="opencode-settings__button-row">
        <Button type="submit" disabled={openrouterStatus.state !== "valid"}>
          Run selected model
        </Button>
        <Badge variant="outline">{testResultBadge}</Badge>
      </div>
      {#if form?.testResponse}
        <output class="opencode-settings__response">{form.testResponse}</output>
      {/if}
      {#if form?.testResponseError}
        <p
          class="opencode-settings__feedback opencode-settings__feedback--error"
        >
          {form.testResponseError}
        </p>
      {/if}
    </form>
  </OpencodeSurface>
</div>
