<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import type { ActionData, PageData } from "./$types";

  let props: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head>
  <title>Experience Bench</title>
</svelte:head>

<main class="catalog">
  <header>
    <h1>Experience Bench</h1>
    <p>Select an experience to play</p>
  </header>

  <section class="create-experience">
    <h2>New Experience</h2>
    <form method="POST" action="?/createExperience">
      <Input name="title" placeholder="Titel" value={props.form?.title ?? ""} />
      <Input
        name="keywords"
        placeholder="Stichwörter, getrennt durch Kommas"
        value={props.form?.keywords ?? ""}
      />
      <Button type="submit">Create experience</Button>
    </form>
    <p class="feedback">
      {props.form?.createExperienceError ??
        props.form?.createExperienceMessage ??
        ""}
    </p>
  </section>

  <div class="grid">
    {#each props.data.experiences as exp}
      <a href="/play/{exp.id}" class="card">
        <h2>{exp.name}</h2>
        <p class="description">{exp.description}</p>
        <span class="meta">v{exp.version} · {exp.author}</span>
      </a>
    {/each}
  </div>
</main>

<style>
  :global(body) {
    margin: 0;
    font-family:
      system-ui,
      -apple-system,
      sans-serif;
    background: #0a0a0f;
    color: #e0e0e0;
  }

  .catalog {
    max-width: 800px;
    margin: 0 auto;
    padding: 3rem 1.5rem;
  }

  header {
    margin-bottom: 2.5rem;
  }

  .create-experience {
    margin-bottom: 2rem;
    padding: 1.5rem;
    border: 1px solid #222;
    border-radius: 12px;
    background: #111118;
  }

  .create-experience h2 {
    margin: 0 0 1rem;
    font-size: 1rem;
    color: #fff;
  }

  form {
    display: grid;
    gap: 0.75rem;
  }

  .feedback {
    min-height: 1.25rem;
    margin: 0.75rem 0 0;
    font-size: 0.85rem;
    color: #8f8f99;
  }

  h1 {
    font-size: 2rem;
    font-weight: 700;
    margin: 0 0 0.5rem;
    color: #fff;
  }

  header p {
    margin: 0;
    color: #888;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1rem;
  }

  .card {
    display: block;
    padding: 1.5rem;
    border: 1px solid #222;
    border-radius: 12px;
    background: #111118;
    text-decoration: none;
    color: inherit;
    transition:
      border-color 0.2s,
      background 0.2s;
  }

  .card:hover {
    border-color: #444;
    background: #16161f;
  }

  .card h2 {
    margin: 0 0 0.5rem;
    font-size: 1.25rem;
    color: #fff;
  }

  .description {
    margin: 0 0 1rem;
    font-size: 0.9rem;
    color: #999;
    line-height: 1.4;
  }

  .meta {
    font-size: 0.75rem;
    color: #555;
  }
</style>
