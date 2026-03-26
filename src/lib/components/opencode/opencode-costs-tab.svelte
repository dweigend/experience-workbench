<script lang="ts">
import BadgeDollarSignIcon from "@lucide/svelte/icons/badge-dollar-sign";
import ChartAreaIcon from "@lucide/svelte/icons/chart-area";
import { AreaChart } from "layerchart";
import { Badge } from "$lib/components/ui/badge";
import { type ChartConfig, Container as ChartContainer } from "$lib/components/ui/chart";
import { Separator } from "$lib/components/ui/separator";
import * as Table from "$lib/components/ui/table";
import { formatCurrency } from "$lib/opencode/format";
import type { PageData } from "../../../routes/opencode/$types";
import OpencodeSurface from "./opencode-surface.svelte";

interface Props {
	usageSummary: PageData["dashboard"]["usageSummary"];
	modelCostBreakdown: PageData["dashboard"]["modelCostBreakdown"];
}

let { usageSummary, modelCostBreakdown }: Props = $props();

const chartConfig = {
	spend: {
		color: "oklch(0.76 0.16 162)",
		label: "Spend",
	},
} satisfies ChartConfig;

const averageRequestCost = $derived(
	usageSummary.totalRequests === 0 ? 0 : usageSummary.totalSpend / usageSummary.totalRequests,
);

const hasSpendHistory = $derived(
	usageSummary.totalSpend > 0 || usageSummary.points.some((point) => point.spend > 0),
);
</script>

<div class="bench-grid">
  <OpencodeSurface
    title="Usage & spend"
    description="Seven-day usage tracked from local OpenCode prompt history."
  >
    {#snippet icon()}
      <ChartAreaIcon />
    {/snippet}
    {#snippet aside()}
      {#if usageSummary.lastUpdatedAt}
        <Badge variant="outline">Updated {usageSummary.lastUpdatedAt}</Badge>
      {/if}
    {/snippet}
    {#if hasSpendHistory}
      <ChartContainer config={chartConfig} class="bench-chart">
        <AreaChart
          data={usageSummary.points}
          x="label"
          y="spend"
          axis
          grid
          legend={false}
          points={false}
        />
      </ChartContainer>
    {:else}
      <div class="bench-chart bench-chart--empty">
        <p class="bench-text">
          No spend recorded in the last seven days.
        </p>
        <p class="bench-mono">{formatCurrency(0)}</p>
      </div>
    {/if}
  </OpencodeSurface>

  <OpencodeSurface
    title="Cost overview"
    description="Summary metrics and per-model spend in one compact surface."
  >
    {#snippet icon()}
      <BadgeDollarSignIcon />
    {/snippet}
    <Table.Root>
        <Table.Body>
          <Table.Row>
            <Table.Cell class="bench-label"
              >7d spend</Table.Cell
            >
            <Table.Cell class="bench-mono">
              {formatCurrency(usageSummary.totalSpend)}
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell class="bench-label"
              >Requests</Table.Cell
            >
            <Table.Cell class="bench-mono">
              {usageSummary.totalRequests}
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell class="bench-label"
              >Avg. cost / req</Table.Cell
            >
            <Table.Cell class="bench-mono">
              {formatCurrency(averageRequestCost)}
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell class="bench-label"
              >Active models</Table.Cell
            >
            <Table.Cell class="bench-mono">
              {modelCostBreakdown.length}
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    <Separator />
      {#if modelCostBreakdown.length}
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.Head>Model</Table.Head>
              <Table.Head>Requests</Table.Head>
              <Table.Head>Spend</Table.Head>
              <Table.Head>Share</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {#each modelCostBreakdown as entry (entry.modelId)}
              <Table.Row>
                <Table.Cell class="bench-label"
                  >{entry.modelId}</Table.Cell
                >
                <Table.Cell>{entry.requestCount}</Table.Cell>
                <Table.Cell class="bench-mono"
                  >{entry.spend}</Table.Cell
                >
                <Table.Cell>{entry.share}</Table.Cell>
              </Table.Row>
            {/each}
          </Table.Body>
        </Table.Root>
      {:else}
        <p class="bench-text">
          No usage has been recorded yet. Run a smoke test or edit a file to
          start collecting local spend telemetry.
        </p>
      {/if}
  </OpencodeSurface>
</div>
