import type { ExperienceBuilderModuleId } from "$lib/experiences/builder";
import type { BuilderIntentClassification } from "./builder-intent-planner";

export interface BuilderIntentPlannerFixture {
	id: string;
	label: string;
	prompt: string;
	expectedClassification: BuilderIntentClassification;
	expectedModuleId?: ExperienceBuilderModuleId;
	note: string;
}

export const BUILDER_INTENT_PLANNER_FIXTURES: BuilderIntentPlannerFixture[] = [
	{
		id: "fog-denser",
		label: "Fog density",
		prompt: "make the fog denser",
		expectedClassification: "local-other",
		expectedModuleId: "atmosphere",
		note: "A straightforward atmosphere ownership check.",
	},
	{
		id: "sunset-sky",
		label: "Sunset sky",
		prompt: "change the sky color at sunset",
		expectedClassification: "local-other",
		expectedModuleId: "sky",
		note: "Should steer toward sky ownership instead of lights.",
	},
	{
		id: "neon-ground",
		label: "Neon ground",
		prompt: "make the ground glow neon green",
		expectedClassification: "local-other",
		note: "Useful for comparing materials-first and terrain-first rankings.",
	},
	{
		id: "stormy-world",
		label: "Stormy world",
		prompt:
			"make the whole world feel stormy with darker sky, stronger wind sound, and flashing lights",
		expectedClassification: "global",
		note: "A coordinated request that should not run through one file.",
	},
];
