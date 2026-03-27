import type { LibrarySnippet } from "../types";

interface AssetManifestExample {
	key: string;
	kind: "texture" | "audio" | "mesh";
	preload: boolean;
}

export const assetManifestSnippet: LibrarySnippet<AssetManifestExample> = {
	meta: {
		id: "asset-manifest-entry",
		title: "Asset Manifest Entry",
		type: "assets",
		summary: "Small manifest record for assets that should stay declarative.",
		tags: ["assets", "manifest", "preload"],
	},
	example: {
		key: "cloud-noise-map",
		kind: "texture",
		preload: true,
	},
};
