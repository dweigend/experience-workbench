import { error } from "@sveltejs/kit";
import { getExperience } from "$lib/experiences/catalog";
import type { PageLoad } from "./$types";

export const ssr = false;

export const load: PageLoad = ({ params, url }) => {
	try {
		const manifest = getExperience(params.id);
		return {
			embedded: url.searchParams.get("embed") === "1",
			experienceId: params.id,
			name: manifest.name,
		};
	} catch {
		error(404, `Experience "${params.id}" not found`);
	}
};
