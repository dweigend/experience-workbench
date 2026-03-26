<script lang="ts">
  import OpencodeExperienceEditor from "$lib/components/opencode/opencode-experience-editor.svelte";
  import WorkspaceShell from "$lib/components/workspace-shell.svelte";
  import type { ActionData, PageData } from "./$types";

  let props: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head>
  <title>OpenCode Experience Editor</title>
</svelte:head>

<WorkspaceShell
  eyebrow="Workspace"
  title="OpenCode Experience Editor"
  pageClass="bench-page--opencode-editor"
  experiences={props.data.experiences.map((experience) => ({
    id: experience.id,
    name: experience.name,
  }))}
>
  <OpencodeExperienceEditor data={props.data} form={props.form} />
</WorkspaceShell>
