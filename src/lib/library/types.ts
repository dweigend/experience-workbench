export type LibrarySnippetType =
	| "terrain"
	| "sky"
	| "atmosphere"
	| "materials"
	| "objects"
	| "effects"
	| "sounds"
	| "lights"
	| "kernel"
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
