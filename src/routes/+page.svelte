<script lang="ts">
  import PlayIcon from "@lucide/svelte/icons/play";
  import { Button } from "$lib/components/ui/button";
  import * as Card from "$lib/components/ui/card";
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
  experiences={props.data.experiences.map((experience) => ({
    id: experience.id,
    name: experience.name,
  }))}
>
  <Card.Root>
    <Card.Header>
      <div class="bench-row">
        <div>
          <Card.Title>Catalog</Card.Title>
        </div>
        <Button
          href={`/play/${props.data.templatePreview.id}`}
          size="sm"
          variant="outline"
        >
          <PlayIcon />
          Test Template
        </Button>
      </div>
    </Card.Header>
    <Separator />
    <Card.Content class="bench-stack">
      <p class="bench-text">
        {props.data.templatePreview.description}
      </p>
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
              <Table.Cell class="bench-label">{exp.name}</Table.Cell>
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
    </Card.Content>
  </Card.Root>
</WorkspaceShell>
