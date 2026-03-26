<script lang="ts">
import CableIcon from "@lucide/svelte/icons/cable";
import CheckCircle2Icon from "@lucide/svelte/icons/check-circle-2";
import { Badge } from "$lib/components/ui/badge";
import { Button } from "$lib/components/ui/button";
import { Input } from "$lib/components/ui/input";
import { Label } from "$lib/components/ui/label";
import { Separator } from "$lib/components/ui/separator";
import { Switch } from "$lib/components/ui/switch";
import * as Table from "$lib/components/ui/table";
import { Textarea } from "$lib/components/ui/textarea";
import OpencodeSurface from "./opencode-surface.svelte";
import type { ActionData, PageData } from "../../../routes/opencode/$types";

export interface McpFormState {
	serverName: string;
	command: string;
	environmentJson: string;
	timeoutMs: string;
	enabled: boolean;
	autoConnect: boolean;
}

export interface PluginFormState {
	preset: string;
	toolCalls: boolean;
	structuredOutput: boolean;
	reasoning: boolean;
	costGuards: boolean;
}

interface Props {
	integrations: PageData["dashboard"]["integrations"];
	plugins: PageData["dashboard"]["plugins"];
	mcp: McpFormState;
	plugin: PluginFormState;
	form: ActionData;
}

let { integrations, plugins, mcp, plugin, form }: Props = $props();

function getIntegrationBadgeVariant(status: Props["integrations"][number]["status"]) {
	switch (status) {
		case "embedded":
		case "connected":
			return "success";
		case "ready":
			return "secondary";
		case "disabled":
		case "planned":
			return "warning";
		default:
			return "danger";
	}
}
</script>

<div class="opencode-settings__stack">
	<OpencodeSurface
		title="Integration inventory"
		description="MCP- und Runtime-Affordanzen als strukturierte Tabelle statt Kachelwand."
	>
		{#snippet icon()}
			<CableIcon />
		{/snippet}
		<div class="opencode-settings__table-wrap">
			<Table.Root>
				<Table.Header>
					<Table.Row>
						<Table.Head>Integration</Table.Head>
						<Table.Head>Status</Table.Head>
						<Table.Head>Description</Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{#each integrations as integration (integration.id)}
						<Table.Row>
							<Table.Cell class="opencode-settings__cell-label">
								{integration.title}
							</Table.Cell>
							<Table.Cell>
								<Badge variant={getIntegrationBadgeVariant(integration.status)}>
									{integration.status}
								</Badge>
							</Table.Cell>
							<Table.Cell>{integration.description}</Table.Cell>
						</Table.Row>
					{/each}
				</Table.Body>
			</Table.Root>
		</div>
	</OpencodeSurface>

	<div class="opencode-settings__split-grid">
		<OpencodeSurface
			title="MCP setup"
			description="Lokale MCP-Konfiguration fuer die OpenCode-Runtime."
		>
			{#snippet icon()}
				<CableIcon />
			{/snippet}
			<form method="POST" action="?/saveMcpSettings" class="opencode-settings__form">
				<input type="hidden" name="enabled" value={String(mcp.enabled)} />
				<input type="hidden" name="autoConnect" value={String(mcp.autoConnect)} />

				<div class="opencode-settings__settings-grid">
					<div class="opencode-settings__field">
						<Label for="server-name">MCP server name</Label>
						<Input id="server-name" name="serverName" bind:value={mcp.serverName} />
					</div>
					<div class="opencode-settings__field">
						<Label for="timeout-ms">Timeout (ms)</Label>
						<Input
							id="timeout-ms"
							name="timeoutMs"
							bind:value={mcp.timeoutMs}
							step="100"
							type="number"
						/>
					</div>
				</div>

				<div class="opencode-settings__field">
					<Label for="mcp-command">Local MCP command</Label>
					<Textarea id="mcp-command" name="command" bind:value={mcp.command} />
				</div>

				<div class="opencode-settings__field">
					<Label for="environment-json">Environment JSON</Label>
					<Textarea id="environment-json" name="environmentJson" bind:value={mcp.environmentJson} />
				</div>

				<div class="opencode-settings__switch-list">
					<div class="opencode-settings__switch-line">
						<div>
							<Label for="mcp-enabled">Enable MCP</Label>
							<p class="opencode-settings__hint">
								Adds the local MCP server to the runtime config.
							</p>
						</div>
						<Switch id="mcp-enabled" bind:checked={mcp.enabled} />
					</div>
					<Separator />
					<div class="opencode-settings__switch-line">
						<div>
							<Label for="auto-connect">Auto connect</Label>
							<p class="opencode-settings__hint">
								Connect the configured MCP server after runtime sync.
							</p>
						</div>
						<Switch id="auto-connect" bind:checked={mcp.autoConnect} />
					</div>
				</div>

				<div class="opencode-settings__button-row">
					<Button type="submit">Save MCP settings</Button>
					<Badge variant="outline">{mcp.serverName || "local-filesystem"}</Badge>
				</div>

				{#if form?.mcpMessage}
					<p class="opencode-settings__feedback opencode-settings__feedback--success">
						{form.mcpMessage}
					</p>
				{/if}
				{#if form?.mcpError}
					<p class="opencode-settings__feedback opencode-settings__feedback--error">
						{form.mcpError}
					</p>
				{/if}
			</form>
		</OpencodeSurface>

		<OpencodeSurface
			title="Plugins"
			description="App-level toggles und Presets mit klarer vertikaler Struktur."
		>
			{#snippet icon()}
				<CheckCircle2Icon />
			{/snippet}
			<form method="POST" action="?/savePluginSettings" class="opencode-settings__form">
				<input type="hidden" name="toolCalls" value={String(plugin.toolCalls)} />
				<input
					type="hidden"
					name="structuredOutput"
					value={String(plugin.structuredOutput)}
				/>
				<input type="hidden" name="reasoning" value={String(plugin.reasoning)} />
				<input type="hidden" name="costGuards" value={String(plugin.costGuards)} />

				<div class="opencode-settings__switch-list">
					{#each plugins as p, index (p.id)}
						<div class="opencode-settings__switch-line">
							<div>
								<Label for={p.id}>{p.title}</Label>
								<p class="opencode-settings__hint">{p.description}</p>
							</div>
							{#if p.id === "toolCalls"}
								<Switch id={p.id} bind:checked={plugin.toolCalls} />
							{:else if p.id === "structuredOutput"}
								<Switch id={p.id} bind:checked={plugin.structuredOutput} />
							{:else if p.id === "reasoning"}
								<Switch id={p.id} bind:checked={plugin.reasoning} />
							{:else}
								<Switch id={p.id} bind:checked={plugin.costGuards} />
							{/if}
						</div>
						{#if index < plugins.length - 1}
							<Separator />
						{/if}
					{/each}
				</div>

				<div class="opencode-settings__field">
					<Label for="plugin-preset">Plugin preset</Label>
					<Textarea id="plugin-preset" name="preset" bind:value={plugin.preset} />
				</div>

				<div class="opencode-settings__button-row">
					<Button type="submit">Save plugin settings</Button>
					<Badge variant="outline">Local settings only</Badge>
				</div>

				{#if form?.pluginMessage}
					<p class="opencode-settings__feedback opencode-settings__feedback--success">
						{form.pluginMessage}
					</p>
				{/if}
				{#if form?.pluginError}
					<p class="opencode-settings__feedback opencode-settings__feedback--error">
						{form.pluginError}
					</p>
				{/if}
			</form>
		</OpencodeSurface>
	</div>
</div>
