<script lang="ts">
import { onMount } from "svelte";
import * as THREE from "three";
import { KEYBOARD_STEP_DEGREES } from "$lib/experiences/controls";
import type { ActiveExperience } from "$lib/experiences/loader";
import { loadExperience, setActiveExperienceId, unloadExperience } from "$lib/experiences/loader";
import { normalizePreviewRuntimeError, type PreviewRuntimePhase } from "$lib/experiences/runtime";
import type { FlightPlayer } from "$lib/library/runtime/player/flight-player";

interface ExperienceStateWithPlayer {
	player?: FlightPlayer;
	camera?: THREE.PerspectiveCamera;
}

const S = KEYBOARD_STEP_DEGREES;

let { data } = $props();

let canvas: HTMLCanvasElement;
let previewError = $state<{
	phase: PreviewRuntimePhase;
	message: string;
} | null>(null);
let loaded = $state(false);

const errorHeadline = $derived(data.embedded ? "Preview error" : "Experience error");
const errorSummary = $derived.by(() => {
	switch (previewError?.phase) {
		case "import":
			return "The preview runtime could not import this experience.";
		case "setup":
			return "The experience failed while setting up the scene.";
		case "tick":
			return "The experience crashed while running inside the preview.";
		default:
			return "";
	}
});

function reloadPreview() {
	window.location.reload();
}

function readInput(keys: Record<string, boolean>) {
	return {
		pitch: (keys.KeyW || keys.ArrowUp ? -S : 0) + (keys.KeyS || keys.ArrowDown ? S : 0),
		roll: (keys.KeyA || keys.ArrowLeft ? -S : 0) + (keys.KeyD || keys.ArrowRight ? S : 0),
		accelerate: !!keys.Space,
		brake: !!keys.ShiftLeft || !!keys.ShiftRight,
	};
}

onMount(() => {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
	renderer.setSize(window.innerWidth, window.innerHeight);
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.shadowMap.enabled = true;

	const scene = new THREE.Scene();
	const fallbackCamera = new THREE.PerspectiveCamera(
		75,
		window.innerWidth / window.innerHeight,
		0.1,
		1000,
	);

	let active: ActiveExperience | null = null;
	let animationId = 0;
	const timer = new THREE.Timer();
	const keys: Record<string, boolean> = {};
	timer.connect(document);

	function handlePreviewError(phase: PreviewRuntimePhase, cause: unknown) {
		const runtimeError = normalizePreviewRuntimeError(phase, cause, "Preview failed.");

		previewError = {
			phase: runtimeError.phase,
			message: runtimeError.message,
		};
		loaded = false;
		cancelAnimationFrame(animationId);

		if (active) {
			unloadExperience(scene);
			active = null;
		}
	}

	function onKeyDown(e: KeyboardEvent) {
		keys[e.code] = true;
	}
	function onKeyUp(e: KeyboardEvent) {
		keys[e.code] = false;
	}
	window.addEventListener("keydown", onKeyDown);
	window.addEventListener("keyup", onKeyUp);

	function onResize() {
		const w = window.innerWidth;
		const h = window.innerHeight;
		fallbackCamera.aspect = w / h;
		fallbackCamera.updateProjectionMatrix();
		renderer.setSize(w, h);
	}
	window.addEventListener("resize", onResize);

	function animate(timestamp?: number) {
		animationId = requestAnimationFrame(animate);
		if (!active || previewError) return;

		try {
			timer.update(timestamp);
			const delta = Math.min(timer.getDelta(), 0.1);
			const input = readInput(keys);
			const { pitch, roll, accelerate, brake } = input;

			active.manifest.updatePlayer({ pitch, roll }, { accelerate, brake }, active.state, delta);

			const s = active.state as ExperienceStateWithPlayer;
			const result = active.manifest.tick(active.state, {
				delta,
				elapsed: timer.getElapsed(),
				camera: fallbackCamera,
				playerPosition: s.player?.rig.position ?? new THREE.Vector3(),
				playerRotation: s.player?.rig.rotation ?? new THREE.Euler(),
			});
			active.state = result.state;

			const rs = result.state as ExperienceStateWithPlayer;
			const renderCamera = rs.camera ?? fallbackCamera;
			renderCamera.aspect = window.innerWidth / window.innerHeight;
			renderCamera.updateProjectionMatrix();

			renderer.render(scene, renderCamera);
		} catch (cause) {
			handlePreviewError("tick", cause);
		}
	}

	loadExperience(data.experienceId, {
		scene,
		camera: fallbackCamera,
		renderer,
	})
		.then((exp) => {
			active = exp;
			loaded = true;
			previewError = null;
			setActiveExperienceId(data.experienceId);
			timer.reset();
			animate();
		})
		.catch((cause) => {
			handlePreviewError("setup", cause);
		});

	return () => {
		cancelAnimationFrame(animationId);
		window.removeEventListener("keydown", onKeyDown);
		window.removeEventListener("keyup", onKeyUp);
		window.removeEventListener("resize", onResize);
		unloadExperience(scene);
		timer.dispose();
		timer.disconnect();
		renderer.dispose();
	};
});
</script>

<svelte:head>
  <title>{data.name} | Experience Bench</title>
</svelte:head>

<div class="player">
  <canvas bind:this={canvas}></canvas>

  {#if !data.embedded}
    <a href="/" class="back">← Back</a>
  {/if}

  {#if !loaded && !previewError}
    <div class="overlay">
      <p>Loading {data.name}...</p>
    </div>
  {/if}

  {#if previewError}
    <div class="overlay error">
      <p>{errorHeadline}</p>
      <p>{errorSummary}</p>
      <p class="detail">{previewError.message}</p>
      <div class="actions">
        <button class="btn" onclick={reloadPreview} type="button">
          Retry preview
        </button>
        {#if !data.embedded}
          <a href="/" class="btn">Back to catalog</a>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  :global(body) {
    margin: 0;
    overflow: hidden;
    background: #000;
  }

  .player {
    position: fixed;
    inset: 0;
  }

  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }

  .back {
    position: fixed;
    top: 1rem;
    left: 1rem;
    z-index: 10;
    padding: 0.5rem 1rem;
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 8px;
    text-decoration: none;
    font-size: 0.85rem;
    backdrop-filter: blur(8px);
    transition: background 0.2s;
  }

  .back:hover {
    background: rgba(0, 0, 0, 0.8);
  }

  .overlay {
    position: fixed;
    inset: 0;
    z-index: 5;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.85);
    color: #fff;
    font-family:
      system-ui,
      -apple-system,
      sans-serif;
  }

  .overlay p {
    margin: 0.5rem 0;
  }

  .error .detail {
    color: #f66;
    font-size: 0.85rem;
    max-width: 400px;
    text-align: center;
  }

  .btn {
    margin-top: 1rem;
    padding: 0.6rem 1.2rem;
    background: #222;
    color: #fff;
    border: 1px solid #444;
    border-radius: 8px;
    text-decoration: none;
    font-size: 0.85rem;
  }

  .btn:hover {
    background: #333;
  }

  .actions {
    display: flex;
    gap: 0.75rem;
  }
</style>
