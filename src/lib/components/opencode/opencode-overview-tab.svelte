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
  import { formatCurrency } from "$lib/opencode/format";
  import type { ActionData, PageData } from "../../../routes/opencode/$types";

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

  const providerBadgeVariant = $derived.by(() => {
    switch (openrouterStatus.state) {
      case "valid":
        return "success";
      case "missing":
      case "unreachable":
        return "warning";
      default:
        return "danger";
    }
  });

  const providerLabel = $derived.by(() => {
    switch (openrouterStatus.state) {
      case "valid":
        return "Connected";
      case "missing":
        return "Missing key";
      case "unreachable":
        return "Validation blocked";
      default:
        return "Needs attention";
    }
  });

  const runtimeBadgeVariant = $derived(
    opencodeStatus.ready ? "success" : "danger",
  );

  const runtimeLabel = $derived(
    opencodeStatus.ready ? "Runtime ready" : "Runtime error",
  );

  const runtimeStatusText = $derived(
    opencodeStatus.ready && opencodeStatus.url
      ? `Runtime on ${opencodeStatus.url}`
      : `Runtime unavailable: ${opencodeStatus.error ?? "Unknown error."}`,
  );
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
      <Badge variant={providerBadgeVariant}>{providerLabel}</Badge>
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
      <Badge variant={runtimeBadgeVariant}>{runtimeLabel}</Badge>
    {/snippet}
    <p class="opencode-settings__status-copy">{runtimeStatusText}</p>
    <div class="opencode-settings__table-wrap">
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
    </div>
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
