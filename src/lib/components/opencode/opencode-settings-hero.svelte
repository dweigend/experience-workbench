<script lang="ts">
import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
import ExternalLinkIcon from "@lucide/svelte/icons/external-link";
import { Button } from "$lib/components/ui/button";
</script>

<header class="opencode-settings__hero">
  <div class="opencode-settings__hero-copy">
    <p class="opencode-settings__eyebrow">Settings Dashboard</p>
    <h2 class="opencode-settings__title">OpenCode control surface</h2>
    <p class="opencode-settings__subtitle">
      Konfiguriere OpenRouter, das Default-Modell, MCP-Runtime-Wiring und
      lokale Plugin-Presets getrennt vom Experience-Editor.
    </p>
  </div>
  <div class="opencode-settings__hero-actions">
    <Button href="/opencode/experience" variant="outline">
      Experience editor
      <ArrowRightIcon />
    </Button>
    <Button
      href="https://openrouter.ai/docs/api-reference/overview"
      target="_blank"
      variant="ghost"
    >
      OpenRouter docs
      <ExternalLinkIcon />
    </Button>
  </div>
</header>
