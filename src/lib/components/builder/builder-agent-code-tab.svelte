<script lang="ts">
  import * as Card from "$lib/components/ui/card";

  // The code tab stays intentionally lightweight until a dedicated editor is wired in.
  const sampleCode = `import { Engine } from "@os/core";
import { Grid, Monolith } from "./entities";

// Initializing 3D context
const scene = new Engine({
  antialias: true,
  alpha: false,
  shadows: "ultra"
});

scene.initialize(() => {
  const floor = new Grid({
    density: 0.84,
    color: "#ffffff"
  });
});`;
</script>

<Card.Root class="h-full">
  <Card.Content class="bench-builder-code">
    <div class="bench-builder-code__header">
      <div>
        <p class="bench-label">Scene.ts</p>
        <p class="bench-text">Static preview of the selected builder file.</p>
      </div>
      <span class="bench-builder-code__encoding">UTF-8</span>
    </div>

    <pre class="bench-builder-code__surface"><code>{sampleCode}</code></pre>
  </Card.Content>
</Card.Root>
