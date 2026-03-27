export type LibrarySnippetType =
	| "shaders"
	| "world"
	| "player"
	| "environment"
	| "postfx"
	| "audio"
	| "interactions"
	| "agents"
	| "ui"
	| "input"
	| "timeline"
	| "physics"
	| "assets";

export interface LibrarySnippetMeta {
	id: string;
	title: string;
	type: LibrarySnippetType;
	summary: string;
	tags: string[];
}

export interface LibrarySnippet<TExample> {
	meta: LibrarySnippetMeta;
	example: TExample;
}
