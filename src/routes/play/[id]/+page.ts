import { error } from "@sveltejs/kit";
import { getExperience } from "$lib/experiences/catalog";
import type { PageLoad } from "./$types";

export const ssr = false;

export const load: PageLoad = ({ params }) => {
	try {
		const manifest = getExperience(params.id);
		return { experienceId: params.id, name: manifest.name };
	} catch {
		error(404, `Experience "${params.id}" not found`);
	}
};
