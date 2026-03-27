<script lang="ts">
  import { Slider } from "$lib/components/ui/slider";
  import type { BuilderControlDefinition } from "./builder.types";

  let { control }: { control: BuilderControlDefinition } = $props();

  let sliderValue = $state(0);

  $effect(() => {
    sliderValue = control.value;
  });

  const valueLabel = $derived.by(() => {
    const nextValue = sliderValue;
    const digits = control.fractionDigits ?? 0;
    const formattedValue = nextValue.toFixed(digits);

    return control.unit ? `${formattedValue}${control.unit}` : formattedValue;
  });
</script>

<div class="bench-builder-control">
  <div class="bench-builder-control__meta">
    <span>{control.label}</span>
    <span>{valueLabel}</span>
  </div>

  <Slider
    bind:value={sliderValue}
    class="bench-builder-control__slider"
    max={control.max}
    min={control.min}
    step={control.step}
    type="single"
  />
</div>
