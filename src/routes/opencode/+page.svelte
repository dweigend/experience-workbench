<script lang="ts">
  import OpencodeSettingsDashboard from "$lib/components/opencode/opencode-settings-dashboard.svelte";
  import WorkspaceShell from "$lib/components/workspace-shell.svelte";
  import type { ActionData, PageData } from "./$types";

  let props: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head>
  <title>OpenCode Settings</title>
</svelte:head>

<WorkspaceShell
  eyebrow="Workspace"
  title="OpenCode Settings"
  pageClass="bench-page--opencode-settings"
  experiences={props.data.experiences}
>
  <OpencodeSettingsDashboard data={props.data} form={props.form} />
</WorkspaceShell>
