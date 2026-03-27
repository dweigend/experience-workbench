import { javascript } from "@codemirror/lang-javascript";
import type { Extension } from "@codemirror/state";

export type CodeEditorLanguage = "javascript" | "text" | "typescript";

export function getCodeEditorLanguageExtension(language: CodeEditorLanguage): Extension {
	switch (language) {
		case "javascript":
			return javascript();
		case "typescript":
			return javascript({ typescript: true });
		default:
			return [];
	}
}
