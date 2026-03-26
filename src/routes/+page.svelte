<script lang="ts">
  import PlayIcon from "@lucide/svelte/icons/play";
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { Separator } from "$lib/components/ui/separator";
  import * as Table from "$lib/components/ui/table";
  import WorkspaceShell from "$lib/components/workspace-shell.svelte";
  import type { ActionData, PageData } from "./$types";

  let props: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head>
  <title>Experience Bench</title>
</svelte:head>

<WorkspaceShell
  eyebrow="Workspace"
  title="Experience Catalog"
  pageClass="bench-page--catalog"
  experiences={props.data.experiences.map((experience) => ({
    id: experience.id,
    name: experience.name,
  }))}
>
  <section class="bench-panel bench-section">
    <div class="bench-panel__header">
      <div>
        <h2 class="bench-panel__title">New Experience</h2>
        <p class="bench-panel__copy">
          Scaffold a new experience and let OpenCode extend it afterwards.
        </p>
      </div>
    </div>
    <Separator />
    <form method="POST" action="?/createExperience" class="bench-form">
      <div class="bench-form__grid">
        <Input
          class="bench-input"
          name="title"
          placeholder="Title"
          value={props.form?.title ?? ""}
        />
        <Input
          class="bench-input"
          name="keywords"
          placeholder="Keywords, comma-separated"
          value={props.form?.keywords ?? ""}
        />
      </div>
      <div class="bench-inline-actions">
        <Button class="bench-action" type="submit">Create experience</Button>
        {#if props.form?.createdExperienceName}
          <span class="bench-feedback">
            Created {props.form.createdExperienceName}
          </span>
        {/if}
      </div>
    </form>
    <p class="bench-feedback">
      {props.form?.createExperienceError ??
        props.form?.createExperienceMessage ??
        ""}
    </p>
  </section>

  <section class="bench-panel">
    <div class="bench-panel__header">
      <div>
        <h2 class="bench-panel__title">Catalog</h2>
        <p class="bench-panel__copy">
          Canonical experience order from the catalog with dense metadata and
          direct play links.
        </p>
      </div>
    </div>
    <Separator />
    <div class="bench-table-wrap">
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Experience</Table.Head>
            <Table.Head>Description</Table.Head>
            <Table.Head>Version</Table.Head>
            <Table.Head>Author</Table.Head>
            <Table.Head class="bench-table__actions">Play</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {#each props.data.experiences as exp (exp.id)}
            <Table.Row>
              <Table.Cell class="bench-table__title">{exp.name}</Table.Cell>
              <Table.Cell>{exp.description}</Table.Cell>
              <Table.Cell>{exp.version}</Table.Cell>
              <Table.Cell>{exp.author}</Table.Cell>
              <Table.Cell class="bench-table__actions">
                <Button href={`/play/${exp.id}`} size="sm" variant="outline">
                  <PlayIcon />
                  Play
                </Button>
              </Table.Cell>
            </Table.Row>
          {/each}
        </Table.Body>
      </Table.Root>
    </div>
  </section>
</WorkspaceShell>
