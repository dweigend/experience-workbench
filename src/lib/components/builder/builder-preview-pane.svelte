<script lang="ts">
  import * as Card from "$lib/components/ui/card";

  let {
    experienceId,
    experienceName,
    previewAvailable,
    versionToken,
  }: {
    experienceId: string;
    experienceName: string;
    previewAvailable: boolean;
    versionToken: string;
  } = $props();

  const previewSrc = $derived(
    experienceId && previewAvailable
      ? `/play/${experienceId}?embed=1&v=${encodeURIComponent(versionToken)}`
      : "",
  );
</script>

<Card.Root class="h-full overflow-hidden">
  <Card.Content class="bench-builder-preview">
    {#if previewSrc}
      {#key previewSrc}
        <div class="bench-builder-preview__frame">
          <iframe
            allow="accelerometer; autoplay; fullscreen"
            class="bench-builder-preview__iframe"
            src={previewSrc}
            title={`${experienceName} preview`}
          ></iframe>
        </div>
      {/key}
    {:else}
      <div class="bench-builder-preview__empty">
        {#if experienceId}
          This experience is not registered in the browser preview catalog yet.
        {:else}
          Select an experience to open the preview.
        {/if}
      </div>
    {/if}
  </Card.Content>
</Card.Root>
