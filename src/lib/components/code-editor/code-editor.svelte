<script lang="ts">
  import { Compartment, EditorState } from "@codemirror/state";
  import { EditorView } from "@codemirror/view";
  import { onMount } from "svelte";
  import { basicSetup } from "codemirror";
  import {
    getCodeEditorLanguageExtension,
    type CodeEditorLanguage,
  } from "./code-editor-languages";

  let {
    value,
    language = "typescript",
    readOnly = false,
    ariaLabel = "Code editor",
    onValueChange = () => {},
  }: {
    value: string;
    language?: CodeEditorLanguage;
    readOnly?: boolean;
    ariaLabel?: string;
    onValueChange?: (value: string) => void;
  } = $props();

  let container: HTMLDivElement | undefined;

  const editableCompartment = new Compartment();
  const languageCompartment = new Compartment();
  const updateListener = EditorView.updateListener.of((update) => {
    if (!update.docChanged) return;
    onValueChange(update.state.doc.toString());
  });
  const theme = EditorView.theme({
    "&": {
      height: "100%",
      backgroundColor: "transparent",
      color: "var(--fg)",
      fontFamily: "var(--font-mono)",
      fontSize: "0.85rem",
    },
    ".cm-scroller": {
      fontFamily: "inherit",
      lineHeight: "1.8",
      overflow: "auto",
    },
    ".cm-content": {
      minHeight: "24rem",
      padding: "1rem",
      caretColor: "var(--fg)",
    },
    ".cm-gutters": {
      border: "none",
      backgroundColor: "color-mix(in oklab, var(--bg) 88%, black)",
      color: "var(--muted-fg)",
    },
    ".cm-activeLine": {
      backgroundColor: "color-mix(in oklab, var(--muted) 62%, transparent)",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "color-mix(in oklab, var(--muted) 76%, transparent)",
    },
    ".cm-selectionBackground, ::selection": {
      backgroundColor: "color-mix(in oklab, var(--focus) 55%, transparent)",
    },
    "&.cm-focused": {
      outline: "none",
    },
    "&.cm-focused .cm-selectionBackground": {
      backgroundColor: "color-mix(in oklab, var(--focus) 55%, transparent)",
    },
    "&.cm-focused .cm-cursor": {
      borderLeftColor: "var(--fg)",
    },
  });

  let view: EditorView | null = null;
  let lastExternalValue = $state("");

  onMount(() => {
    if (!container) return;
    lastExternalValue = value;

    view = new EditorView({
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          theme,
          updateListener,
          languageCompartment.of(getCodeEditorLanguageExtension(language)),
          editableCompartment.of(createEditableExtension(readOnly)),
        ],
      }),
      parent: container,
    });
    view.contentDOM.setAttribute("aria-label", ariaLabel);

    return () => {
      view?.destroy();
      view = null;
    };
  });

  $effect(() => {
    if (!view) return;
    if (value === lastExternalValue) return;
    if (value === view.state.doc.toString()) {
      lastExternalValue = value;
      return;
    }

    view.dispatch({
      changes: {
        from: 0,
        to: view.state.doc.length,
        insert: value,
      },
    });
    lastExternalValue = value;
  });

  $effect(() => {
    if (!view) return;
    view.dispatch({
      effects: editableCompartment.reconfigure(
        createEditableExtension(readOnly),
      ),
    });
  });

  $effect(() => {
    if (!view) return;
    view.dispatch({
      effects: languageCompartment.reconfigure(
        getCodeEditorLanguageExtension(language),
      ),
    });
  });

  $effect(() => {
    if (!view) return;
    view.contentDOM.setAttribute("aria-label", ariaLabel);
  });

  function createEditableExtension(isReadOnly: boolean) {
    return [
      EditorState.readOnly.of(isReadOnly),
      EditorView.editable.of(!isReadOnly),
    ];
  }
</script>

<div bind:this={container} class="bench-code-editor"></div>

<style>
  .bench-code-editor {
    height: 100%;
    min-height: 24rem;
  }

  .bench-code-editor :global(.cm-editor) {
    height: 100%;
  }
</style>
