<script lang="ts">
import BotIcon from "@lucide/svelte/icons/bot";
import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
import SparklesIcon from "@lucide/svelte/icons/sparkles";
import { untrack } from "svelte";
import { Badge } from "$lib/components/ui/badge";
import { Button } from "$lib/components/ui/button";
import { Input } from "$lib/components/ui/input";
import { Label } from "$lib/components/ui/label";
import * as Select from "$lib/components/ui/select";
import { Separator } from "$lib/components/ui/separator";
import { Switch } from "$lib/components/ui/switch";
import * as Table from "$lib/components/ui/table";
import { Textarea } from "$lib/components/ui/textarea";
import {
	formatCompactNumber,
	formatDefaultParameter,
	formatPerMillionCost,
	toInputValue,
} from "$lib/opencode/format";
import type { ActionData, PageData } from "../../../routes/opencode/$types";
import OpencodeSurface from "./opencode-surface.svelte";

interface Props {
	initialModel: PageData["dashboard"]["settings"]["model"];
	models: PageData["dashboard"]["models"];
	form: ActionData;
}

let { initialModel, models, form }: Props = $props();

function createModelFormState(model: Props["initialModel"]) {
	return {
		selectedModelId: model.modelId,
		temperature: toInputValue(model.temperature),
		topP: toInputValue(model.topP),
		topK: toInputValue(model.topK),
		maxTokens: toInputValue(model.maxTokens),
		frequencyPenalty: toInputValue(model.frequencyPenalty),
		presencePenalty: toInputValue(model.presencePenalty),
		repetitionPenalty: toInputValue(model.repetitionPenalty),
		seed: toInputValue(model.seed),
		reasoningMaxTokens: toInputValue(model.reasoningMaxTokens),
		jsonSchema: model.jsonSchema,
		responseFormat: model.responseFormat,
		requireParameters: model.requireParameters,
		toolsEnabled: model.toolsEnabled,
		reasoningEnabled: model.reasoningEnabled,
	};
}

let model = $state(untrack(() => createModelFormState(initialModel)));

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

<div class="bench-grid">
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
		<div class="bench-stack">
			<Label for="selected-model">Default model</Label>
			<Select.Root type="single" bind:value={model.selectedModelId}>
				<Select.Trigger id="selected-model" class="bench-select-trigger">
					{selectedModel.label}
				</Select.Trigger>
				<Select.Content>
					{#each models as m (m.id)}
						<Select.Item value={m.id} label={`${m.label} ${m.id}`}>
							<div class="bench-stack">
								<span>{m.label}</span>
								<span class="bench-text bench-mono">{m.id}</span>
							</div>
						</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
		</div>
		<Table.Root>
				<Table.Body>
					<Table.Row>
						<Table.Cell class="bench-label">Model ID</Table.Cell>
						<Table.Cell class="bench-mono">{selectedModel.id}</Table.Cell>
					</Table.Row>
					<Table.Row>
						<Table.Cell class="bench-label">Context</Table.Cell>
						<Table.Cell class="bench-mono">
							{selectedModel.contextLength != null
								? formatCompactNumber(selectedModel.contextLength)
								: "n/a"}
						</Table.Cell>
					</Table.Row>
					<Table.Row>
						<Table.Cell class="bench-label">Prompt cost</Table.Cell>
						<Table.Cell class="bench-mono">
							{formatPerMillionCost(selectedModel.promptCostPerMillion)}
						</Table.Cell>
					</Table.Row>
					<Table.Row>
						<Table.Cell class="bench-label">Completion cost</Table.Cell>
						<Table.Cell class="bench-mono">
							{formatPerMillionCost(selectedModel.completionCostPerMillion)}
						</Table.Cell>
					</Table.Row>
					<Table.Row>
						<Table.Cell class="bench-label">Supported params</Table.Cell>
						<Table.Cell class="bench-mono">
							{selectedModel.supportedParameters.length}
						</Table.Cell>
					</Table.Row>
				</Table.Body>
			</Table.Root>
		<Separator />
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
							<Table.Cell class="bench-label">{row.label}</Table.Cell>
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
		<form method="POST" action="?/saveModelSettings" class="bench-stack">
			<input type="hidden" name="modelId" value={model.selectedModelId} />
			<input type="hidden" name="requireParameters" value={String(model.requireParameters)} />
			<input type="hidden" name="toolsEnabled" value={String(model.toolsEnabled)} />
			<input type="hidden" name="reasoningEnabled" value={String(model.reasoningEnabled)} />

			<div class="bench-grid">
				<div class="bench-stack">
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
				<div class="bench-stack">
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
				<div class="bench-stack">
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
				<div class="bench-stack">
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
				<div class="bench-stack">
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
				<div class="bench-stack">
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
				<div class="bench-stack">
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
				<div class="bench-stack">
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

			<div class="bench-stack">
				<Label for="response-format">Response format</Label>
				<input type="hidden" name="responseFormat" value={model.responseFormat} />
				<Select.Root type="single" bind:value={model.responseFormat}>
					<Select.Trigger id="response-format" class="bench-select-trigger">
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

			<div class="bench-stack">
				<div class="bench-row">
					<div>
						<Label for="require-parameters">provider.require_parameters</Label>
						<p class="bench-text">
							Erzwingt Provider-Routing nur ueber Kandidaten, die alle gesetzten Parameter
							unterstuetzen.
						</p>
					</div>
					<Switch id="require-parameters" bind:checked={model.requireParameters} />
				</div>
				<Separator />
				<div class="bench-row">
					<div>
						<Label for="tools-enabled">Tools</Label>
						<p class="bench-text">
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
				<div class="bench-row">
					<div>
						<Label for="reasoning-enabled">Reasoning</Label>
						<p class="bench-text">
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
				<div class="bench-stack">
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
				<div class="bench-stack">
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

			<div class="bench-row">
				<Button type="submit">Save model settings</Button>
				<Badge variant="outline">{selectedModel.label}</Badge>
			</div>

			{#if form?.modelMessage}
				<p class="bench-text bench-text--success">
					{form.modelMessage}
				</p>
			{/if}
			{#if form?.modelError}
				<p class="bench-text bench-text--error">
					{form.modelError}
				</p>
			{/if}
		</form>

		<Separator />
		<div class="bench-stack">
			<div class="bench-row">
				<ShieldCheckIcon />
				<div>
					<h4>OpenRouter request hygiene</h4>
					<p class="bench-text">
						Das Dashboard liest `supported_parameters` pro Modell. OpenCode synchronisiert
						aktuell direkt Modell, `temperature`, `top_p` und MCP-Runtime-Config.
					</p>
				</div>
			</div>
		</div>
	</OpencodeSurface>
</div>
