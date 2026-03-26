<script lang="ts">
import BotIcon from "@lucide/svelte/icons/bot";
import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
import SparklesIcon from "@lucide/svelte/icons/sparkles";
import { Badge } from "$lib/components/ui/badge";
import { Button } from "$lib/components/ui/button";
import { Input } from "$lib/components/ui/input";
import { Label } from "$lib/components/ui/label";
import * as Select from "$lib/components/ui/select";
import { Separator } from "$lib/components/ui/separator";
import { Switch } from "$lib/components/ui/switch";
import * as Table from "$lib/components/ui/table";
import { Textarea } from "$lib/components/ui/textarea";
import OpencodeSurface from "./opencode-surface.svelte";
import OpencodeTableWrap from "./opencode-table-wrap.svelte";
import {
	formatCompactNumber,
	formatDefaultParameter,
	formatPerMillionCost,
} from "$lib/opencode/format";
import type { ActionData, PageData } from "../../../routes/opencode/$types";

export interface ModelFormState {
	selectedModelId: string;
	temperature: string;
	topP: string;
	topK: string;
	maxTokens: string;
	frequencyPenalty: string;
	presencePenalty: string;
	repetitionPenalty: string;
	seed: string;
	reasoningMaxTokens: string;
	jsonSchema: string;
	responseFormat: string;
	requireParameters: boolean;
	toolsEnabled: boolean;
	reasoningEnabled: boolean;
}

interface Props {
	models: PageData["dashboard"]["models"];
	model: ModelFormState;
	form: ActionData;
}

let { models, model, form }: Props = $props();

const responseFormatOptions = [
	{ label: "Text", value: "text" },
	{ label: "JSON object", value: "json_object" },
	{ label: "JSON schema", value: "json_schema" },
] as const;

const jsonSchemaPlaceholder = '{"type":"object","properties":{"summary":{"type":"string"}}}';

const selectedModel = $derived(models.find((m) => m.id === model.selectedModelId) ?? models[0]);
const selectedResponseFormatLabel = $derived(
	responseFormatOptions.find((option) => option.value === model.responseFormat)?.label ?? "Text",
);

function supportsParameter(parameter: string): boolean {
	return selectedModel?.supportedParameters.includes(parameter) ?? false;
}

function isConfigured(value: string): boolean {
	return value.trim().length > 0;
}

const supportedParameterRows = $derived.by(() => {
	const supported = new Set(selectedModel?.supportedParameters ?? []);

	function row(id: string, label: string, configured: boolean, defaultValue: unknown) {
		return {
			defaultValue: formatDefaultParameter(defaultValue),
			id,
			isConfigured: configured,
			isSupported: supported.has(id),
			label,
		};
	}

	const dp = selectedModel?.defaultParameters;

	return [
		row("temperature", "Temperature", isConfigured(model.temperature), dp?.temperature),
		row("top_p", "Top P", isConfigured(model.topP), dp?.top_p),
		row("top_k", "Top K", isConfigured(model.topK), dp?.top_k),
		row("max_tokens", "Max tokens", isConfigured(model.maxTokens), dp?.max_tokens),
		row(
			"frequency_penalty",
			"Frequency penalty",
			isConfigured(model.frequencyPenalty),
			dp?.frequency_penalty,
		),
		row(
			"presence_penalty",
			"Presence penalty",
			isConfigured(model.presencePenalty),
			dp?.presence_penalty,
		),
		row(
			"repetition_penalty",
			"Repetition penalty",
			isConfigured(model.repetitionPenalty),
			dp?.repetition_penalty,
		),
		row("seed", "Seed", isConfigured(model.seed), dp?.seed),
		row("tools", "Tools", model.toolsEnabled, dp?.tools),
		row("reasoning", "Reasoning", model.reasoningEnabled, dp?.reasoning),
		row("response_format", "Response format", model.responseFormat !== "text", dp?.response_format),
		row(
			"structured_outputs",
			"Structured outputs",
			model.responseFormat === "json_schema",
			dp?.structured_outputs,
		),
	];
});
</script>

<div class="opencode-settings__split-grid">
	<OpencodeSurface
		title="Model catalog"
		description="Modellauswahl und Provider-Metadaten in kompakter Tabellenform."
	>
		{#snippet icon()}
			<BotIcon />
		{/snippet}
		{#snippet aside()}
			<Badge variant="secondary">{selectedModel.vendor}</Badge>
		{/snippet}
		<div class="opencode-settings__field">
			<Label for="selected-model">Default model</Label>
			<Select.Root type="single" bind:value={model.selectedModelId}>
				<Select.Trigger id="selected-model" class="opencode-settings__select-trigger">
					{selectedModel.label}
				</Select.Trigger>
				<Select.Content>
					{#each models as m (m.id)}
						<Select.Item value={m.id} label={`${m.label} ${m.id}`}>
							<div class="opencode-settings__select-item">
								<span>{m.label}</span>
								<span class="opencode-settings__select-meta">{m.id}</span>
							</div>
						</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
		</div>
		<OpencodeTableWrap>
			<Table.Root>
				<Table.Body>
					<Table.Row>
						<Table.Cell class="opencode-settings__cell-label">Model ID</Table.Cell>
						<Table.Cell class="opencode-settings__cell-value">{selectedModel.id}</Table.Cell>
					</Table.Row>
					<Table.Row>
						<Table.Cell class="opencode-settings__cell-label">Context</Table.Cell>
						<Table.Cell class="opencode-settings__cell-value">
							{selectedModel.contextLength != null
								? formatCompactNumber(selectedModel.contextLength)
								: "n/a"}
						</Table.Cell>
					</Table.Row>
					<Table.Row>
						<Table.Cell class="opencode-settings__cell-label">Prompt cost</Table.Cell>
						<Table.Cell class="opencode-settings__cell-value">
							{formatPerMillionCost(selectedModel.promptCostPerMillion)}
						</Table.Cell>
					</Table.Row>
					<Table.Row>
						<Table.Cell class="opencode-settings__cell-label">Completion cost</Table.Cell>
						<Table.Cell class="opencode-settings__cell-value">
							{formatPerMillionCost(selectedModel.completionCostPerMillion)}
						</Table.Cell>
					</Table.Row>
					<Table.Row>
						<Table.Cell class="opencode-settings__cell-label">Supported params</Table.Cell>
						<Table.Cell class="opencode-settings__cell-value">
							{selectedModel.supportedParameters.length}
						</Table.Cell>
					</Table.Row>
				</Table.Body>
			</Table.Root>
		</OpencodeTableWrap>
		<Separator />
		<OpencodeTableWrap>
			<Table.Root>
				<Table.Header>
					<Table.Row>
						<Table.Head>Parameter</Table.Head>
						<Table.Head>Default</Table.Head>
						<Table.Head>Support</Table.Head>
						<Table.Head>State</Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{#each supportedParameterRows as row (row.id)}
						<Table.Row>
							<Table.Cell class="opencode-settings__cell-label">{row.label}</Table.Cell>
							<Table.Cell>{row.defaultValue}</Table.Cell>
							<Table.Cell>
								<Badge variant={row.isSupported ? "secondary" : "outline"}>
									{row.isSupported ? "Supported" : "Not supported"}
								</Badge>
							</Table.Cell>
							<Table.Cell>
								<Badge variant={row.isConfigured ? "default" : "outline"}>
									{row.isConfigured ? "Configured" : "Idle"}
								</Badge>
							</Table.Cell>
						</Table.Row>
					{/each}
				</Table.Body>
			</Table.Root>
		</OpencodeTableWrap>
	</OpencodeSurface>

	<OpencodeSurface
		title="Model parameters"
		description={`Persist provider-aware settings for ${selectedModel.id}.`}
	>
		{#snippet icon()}
			<SparklesIcon />
		{/snippet}
		{#snippet aside()}
			<Badge variant="outline">Support varies by provider</Badge>
		{/snippet}
		<form method="POST" action="?/saveModelSettings" class="opencode-settings__form">
			<input type="hidden" name="modelId" value={model.selectedModelId} />
			<input type="hidden" name="requireParameters" value={String(model.requireParameters)} />
			<input type="hidden" name="toolsEnabled" value={String(model.toolsEnabled)} />
			<input type="hidden" name="reasoningEnabled" value={String(model.reasoningEnabled)} />

			<div class="opencode-settings__settings-grid">
				<div class="opencode-settings__field">
					<Label for="temperature">Temperature</Label>
					<Input
						id="temperature"
						name="temperature"
						bind:value={model.temperature}
						disabled={!supportsParameter("temperature")}
						step="0.1"
						type="number"
					/>
				</div>
				<div class="opencode-settings__field">
					<Label for="top-p">Top P</Label>
					<Input
						id="top-p"
						name="topP"
						bind:value={model.topP}
						disabled={!supportsParameter("top_p")}
						step="0.1"
						type="number"
					/>
				</div>
				<div class="opencode-settings__field">
					<Label for="top-k">Top K</Label>
					<Input
						id="top-k"
						name="topK"
						bind:value={model.topK}
						disabled={!supportsParameter("top_k")}
						step="1"
						type="number"
					/>
				</div>
				<div class="opencode-settings__field">
					<Label for="max-tokens">Max tokens</Label>
					<Input
						id="max-tokens"
						name="maxTokens"
						bind:value={model.maxTokens}
						disabled={!supportsParameter("max_tokens")}
						step="1"
						type="number"
					/>
				</div>
				<div class="opencode-settings__field">
					<Label for="frequency-penalty">Frequency penalty</Label>
					<Input
						id="frequency-penalty"
						name="frequencyPenalty"
						bind:value={model.frequencyPenalty}
						disabled={!supportsParameter("frequency_penalty")}
						step="0.1"
						type="number"
					/>
				</div>
				<div class="opencode-settings__field">
					<Label for="presence-penalty">Presence penalty</Label>
					<Input
						id="presence-penalty"
						name="presencePenalty"
						bind:value={model.presencePenalty}
						disabled={!supportsParameter("presence_penalty")}
						step="0.1"
						type="number"
					/>
				</div>
				<div class="opencode-settings__field">
					<Label for="repetition-penalty">Repetition penalty</Label>
					<Input
						id="repetition-penalty"
						name="repetitionPenalty"
						bind:value={model.repetitionPenalty}
						disabled={!supportsParameter("repetition_penalty")}
						step="0.1"
						type="number"
					/>
				</div>
				<div class="opencode-settings__field">
					<Label for="seed">Seed</Label>
					<Input
						id="seed"
						name="seed"
						bind:value={model.seed}
						disabled={!supportsParameter("seed")}
						step="1"
						type="number"
					/>
				</div>
			</div>

			<Separator />

			<div class="opencode-settings__field">
				<Label for="response-format">Response format</Label>
				<input type="hidden" name="responseFormat" value={model.responseFormat} />
				<Select.Root type="single" bind:value={model.responseFormat}>
					<Select.Trigger id="response-format" class="opencode-settings__select-trigger">
						{selectedResponseFormatLabel}
					</Select.Trigger>
					<Select.Content>
						{#each responseFormatOptions as option (option.value)}
							<Select.Item
								disabled={option.value !== "text" && !supportsParameter("response_format")}
								value={option.value}
								label={option.label}
							/>
						{/each}
					</Select.Content>
				</Select.Root>
			</div>

			<div class="opencode-settings__switch-list">
				<div class="opencode-settings__switch-line">
					<div>
						<Label for="require-parameters">provider.require_parameters</Label>
						<p class="opencode-settings__hint">
							Erzwingt Provider-Routing nur ueber Kandidaten, die alle gesetzten Parameter
							unterstuetzen.
						</p>
					</div>
					<Switch id="require-parameters" bind:checked={model.requireParameters} />
				</div>
				<Separator />
				<div class="opencode-settings__switch-line">
					<div>
						<Label for="tools-enabled">Tools</Label>
						<p class="opencode-settings__hint">
							Expose tool-related request settings for capable models.
						</p>
					</div>
					<Switch
						id="tools-enabled"
						bind:checked={model.toolsEnabled}
						disabled={!supportsParameter("tools")}
					/>
				</div>
				<Separator />
				<div class="opencode-settings__switch-line">
					<div>
						<Label for="reasoning-enabled">Reasoning</Label>
						<p class="opencode-settings__hint">
							Only meaningful for model families that support reasoning controls.
						</p>
					</div>
					<Switch
						id="reasoning-enabled"
						bind:checked={model.reasoningEnabled}
						disabled={!supportsParameter("reasoning")}
					/>
				</div>
			</div>

			{#if model.reasoningEnabled}
				<div class="opencode-settings__field">
					<Label for="reasoning-max-tokens">Reasoning max tokens</Label>
					<Input
						id="reasoning-max-tokens"
						name="reasoningMaxTokens"
						bind:value={model.reasoningMaxTokens}
						disabled={!supportsParameter("reasoning")}
						step="1"
						type="number"
					/>
				</div>
			{/if}

			{#if model.responseFormat === "json_schema"}
				<div class="opencode-settings__field">
					<Label for="json-schema">JSON schema</Label>
					<Textarea
						id="json-schema"
						name="jsonSchema"
						bind:value={model.jsonSchema}
						disabled={!supportsParameter("structured_outputs")}
						placeholder={jsonSchemaPlaceholder}
					/>
				</div>
			{/if}

			<div class="opencode-settings__button-row">
				<Button type="submit">Save model settings</Button>
				<Badge variant="outline">{selectedModel.label}</Badge>
			</div>

			{#if form?.modelMessage}
				<p class="opencode-settings__feedback opencode-settings__feedback--success">
					{form.modelMessage}
				</p>
			{/if}
			{#if form?.modelError}
				<p class="opencode-settings__feedback opencode-settings__feedback--error">
					{form.modelError}
				</p>
			{/if}
		</form>

		<Separator />
		<div class="opencode-settings__note">
			<div class="opencode-settings__surface-heading">
				<ShieldCheckIcon />
				<div>
					<h4 class="opencode-settings__section-title">OpenRouter request hygiene</h4>
					<p class="opencode-settings__section-copy">
						Das Dashboard liest `supported_parameters` pro Modell. OpenCode synchronisiert
						aktuell direkt Modell, `temperature`, `top_p` und MCP-Runtime-Config.
					</p>
				</div>
			</div>
		</div>
	</OpencodeSurface>
</div>
