import { listExperiences } from "$lib/experiences/catalog";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async () => {
	return {
		workspaceExperiences: listExperiences().map((experience) => ({
			id: experience.id,
			name: experience.name,
		})),
	};
};
