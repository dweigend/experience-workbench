// Loads shell-safe preview route data only. Runtime imports stay in the page
// component and `src/lib/experiences/runtime.ts` so broken experience code
// cannot break route loading before the preview boundary renders.

import { error } from "@sveltejs/kit";
import { getExperienceMetadata } from "$lib/experiences/catalog";
import { hasExperienceRuntime } from "$lib/experiences/runtime";
import type { PageLoad } from "./$types";

export const ssr = false;

export const load: PageLoad = ({ params, url }) => {
	if (!hasExperienceRuntime(params.id)) {
		error(404, `Experience "${params.id}" not found`);
	}

	const metadata = getExperienceMetadata(params.id);

	return {
		embedded: url.searchParams.get("embed") === "1",
		experienceId: params.id,
		name: metadata?.name ?? params.id,
	};
};
