export type ExperienceBuilderStructure = "template" | "custom";

export type ExperienceBuilderModuleId =
  | "manifest"
  | "state"
  | "terrain"
  | "sky"
  | "atmosphere"
  | "materials"
  | "objects"
  | "effects"
  | "sounds"
  | "lights";

export type ExperienceBuilderModuleVisibility = "visible" | "advanced";
export type ExperienceBuilderModuleRailGroup =
  | "primary"
  | "secondary"
  | "advanced";

export interface ExperienceBuilderModuleDefinition {
  id: ExperienceBuilderModuleId;
  title: string;
  fileName: string;
  description: string;
  builderVisibility: ExperienceBuilderModuleVisibility;
  railGroup: ExperienceBuilderModuleRailGroup;
  required: boolean;
  referenceFileNames: string[];
  rules: string[];
  promptHints: string[];
  controlsEmptyState: string;
}

export interface ExperienceBuilderModuleSelection {
  id: ExperienceBuilderModuleId;
  title: string;
  fileName: string;
  description: string;
  builderVisibility: ExperienceBuilderModuleVisibility;
  railGroup: ExperienceBuilderModuleRailGroup;
  required: boolean;
}

const EXPERIENCE_TEMPLATE_CORE_FILE_NAMES = [
  "manifest.ts",
  "state.ts",
  "terrain.ts",
  "sky.ts",
  "atmosphere.ts",
  "materials.ts",
  "objects.ts",
  "effects.ts",
  "sounds.ts",
  "lights.ts",
] as const;

const EXPERIENCE_BUILDER_MODULES: ExperienceBuilderModuleDefinition[] = [
  {
    id: "terrain",
    title: "Terrain",
    fileName: "terrain.ts",
    description:
      "World surface shape, terrain runtime, and terrain-local controls.",
    builderVisibility: "visible",
    railGroup: "primary",
    required: true,
    referenceFileNames: ["README.md", "manifest.ts", "state.ts"],
    rules: [
      "Keep terrain.ts focused on surface generation, terrain updates, and terrain-local controls.",
      "Do not add sky, fog, lights, audio, or post-processing ownership here.",
    ],
    promptHints: [
      "Prefer terrain form, runtime tuning, and terrain-local controls over cross-layer changes.",
      "Keep reusable terrain algorithms in src/lib/library and compose them here.",
    ],
    controlsEmptyState:
      "This layer already owns concrete terrain parameters. Use the prompt to reshape terrain behavior without moving non-terrain ownership here.",
  },
  {
    id: "sky",
    title: "Sky",
    fileName: "sky.ts",
    description: "Backdrop, sky dome visuals, and sky-local controls.",
    builderVisibility: "visible",
    railGroup: "primary",
    required: true,
    referenceFileNames: ["README.md", "manifest.ts", "state.ts"],
    rules: [
      "Keep sky.ts focused on celestial backdrop visuals and sky-local controls.",
      "Do not create or own real light objects here.",
    ],
    promptHints: [
      "Work on backdrop color, dome behavior, and sky-local controls only.",
      "Read light state if needed, but keep physical light ownership inside lights.ts.",
    ],
    controlsEmptyState:
      "This layer exposes direct sky parameters. Prefer prompt changes that stay inside backdrop visuals and sky-local controls.",
  },
  {
    id: "atmosphere",
    title: "Atmosphere",
    fileName: "atmosphere.ts",
    description: "Fog, air density, and atmosphere-local controls.",
    builderVisibility: "visible",
    railGroup: "primary",
    required: true,
    referenceFileNames: ["README.md", "manifest.ts", "state.ts"],
    rules: [
      "Keep atmosphere.ts focused on fog, haze, and atmosphere-local controls.",
      "Do not move terrain generation or light ownership into this file.",
    ],
    promptHints: [
      "Change fog shape, haze mood, and atmosphere-local controls here.",
      "Leave terrain topology and light object creation in their owning files.",
    ],
    controlsEmptyState:
      "This layer already has concrete atmosphere parameters. Keep prompt changes focused on fog and depth cues.",
  },
  {
    id: "materials",
    title: "Materials",
    fileName: "materials.ts",
    description: "Material selection, assignment, and material-local controls.",
    builderVisibility: "visible",
    railGroup: "primary",
    required: true,
    referenceFileNames: ["README.md", "manifest.ts", "state.ts", "terrain.ts"],
    rules: [
      "Keep materials.ts focused on material creation, assignment, and material-local controls.",
      "Prefer reusable material blocks from src/lib/library over inline custom runtime code.",
    ],
    promptHints: [
      "Keep the file centered on material selection and assignment to registered targets.",
      "Prefer adapting shared material blocks over introducing template-local material runtimes.",
    ],
    controlsEmptyState:
      "This layer exposes material parameters directly. Use the prompt to evolve material selection and assignment, not terrain generation.",
  },
  {
    id: "objects",
    title: "Objects",
    fileName: "objects.ts",
    description: "Placed scene content and object-local controls.",
    builderVisibility: "visible",
    railGroup: "secondary",
    required: true,
    referenceFileNames: [
      "README.md",
      "manifest.ts",
      "state.ts",
      "materials.ts",
    ],
    rules: [
      "Keep objects.ts focused on placed content and object-local controls.",
      "Do not move atmosphere, lighting, or material factory ownership here.",
    ],
    promptHints: [
      "Treat this file as a future expansion area for placed content and landmarks.",
      "If you add controls, keep them object-local and avoid duplicating material or light ownership.",
    ],
    controlsEmptyState:
      "This layer is intentionally minimal right now. Use it when you want to introduce real placed scene content and object-local controls.",
  },
  {
    id: "effects",
    title: "Effects",
    fileName: "effects.ts",
    description: "Transient visual effects and effects-local controls.",
    builderVisibility: "visible",
    railGroup: "secondary",
    required: true,
    referenceFileNames: ["README.md", "manifest.ts", "state.ts"],
    rules: [
      "Keep effects.ts focused on transient visual effects and effects-local controls.",
      "Do not move core terrain, sky, or object placement behavior here.",
    ],
    promptHints: [
      "Use this file for transient or render-stage effects only.",
      "Avoid moving persistent atmosphere or base world behavior into this layer.",
    ],
    controlsEmptyState:
      "This layer is reserved for later effect systems. The MVP keeps it available, but not front-and-center, until there is concrete effect ownership.",
  },
  {
    id: "sounds",
    title: "Sounds",
    fileName: "sounds.ts",
    description: "Audio scene setup and sound-local controls.",
    builderVisibility: "visible",
    railGroup: "secondary",
    required: true,
    referenceFileNames: ["README.md", "manifest.ts", "state.ts"],
    rules: [
      "Keep sounds.ts focused on audio setup, audio updates, and sound-local controls.",
      "Do not move visuals or gameplay ownership into this file.",
    ],
    promptHints: [
      "Use this file for listener, ambient bed, and audio-reactive work only.",
      "Keep it separate from visual or terrain logic even if the prompt mentions mood changes.",
    ],
    controlsEmptyState:
      "This layer is intentionally empty until the template gains concrete audio behavior. Use it when you actually want to introduce sound ownership.",
  },
  {
    id: "lights",
    title: "Lights",
    fileName: "lights.ts",
    description:
      "Real light objects, light rig updates, and light-local controls.",
    builderVisibility: "visible",
    railGroup: "primary",
    required: true,
    referenceFileNames: ["README.md", "manifest.ts", "state.ts", "sky.ts"],
    rules: [
      "Keep lights.ts focused on real light objects and light-local controls.",
      "Do not move sky, fog, or material ownership here.",
    ],
    promptHints: [
      "Work on ambient and sun light behavior here, not on backdrop visuals.",
      "Keep light object ownership explicit and localized to this file.",
    ],
    controlsEmptyState:
      "This layer exposes the active light rig parameters. Keep prompt changes focused on actual light objects and their controls.",
  },
  {
    id: "manifest",
    title: "Manifest",
    fileName: "manifest.ts",
    description:
      "Hidden public contract and lifecycle orchestration for the experience.",
    builderVisibility: "advanced",
    railGroup: "advanced",
    required: true,
    referenceFileNames: [
      "README.md",
      "state.ts",
      "terrain.ts",
      "sky.ts",
      "atmosphere.ts",
      "materials.ts",
      "objects.ts",
      "effects.ts",
      "sounds.ts",
      "lights.ts",
    ],
    rules: [
      "Treat manifest.ts as the hidden contract between the experience and the platform.",
      "Keep exports valid and lifecycle wiring intact.",
      "Do not move visible layer behavior into manifest.ts.",
    ],
    promptHints: [
      "Use this file for orchestration, lifecycle order, and public contract updates only.",
      "If a requested behavior belongs in a visible layer, keep the manifest change minimal and wire the layer instead.",
    ],
    controlsEmptyState:
      "Manifest is an advanced file. It does not own user-facing parameter definitions directly beyond wiring the layer arrays into the public contract.",
  },
  {
    id: "state",
    title: "State",
    fileName: "state.ts",
    description: "Hidden shared kernel state and shared helper reads.",
    builderVisibility: "advanced",
    railGroup: "advanced",
    required: true,
    referenceFileNames: ["README.md", "manifest.ts"],
    rules: [
      "Keep state.ts focused on shared state types and tiny helper reads only.",
      "Do not add scene mutations or visible layer behavior here.",
    ],
    promptHints: [
      "Keep shared state explicit and small, with one branch per visible layer.",
      "If behavior becomes reusable across experiences, move it into src/lib/library instead of growing this file.",
    ],
    controlsEmptyState:
      "State is an advanced kernel file. It should stay focused on shared state and helper reads, not on direct builder-facing controls.",
  },
];

const EXPERIENCE_BUILDER_MODULE_MAP = new Map(
  EXPERIENCE_BUILDER_MODULES.map((module) => [module.id, module]),
);

const EXPERIENCE_BUILDER_FILE_MAP = new Map(
  EXPERIENCE_BUILDER_MODULES.map((module) => [module.fileName, module]),
);

export function listExperienceBuilderModuleDefinitions(): ExperienceBuilderModuleDefinition[] {
  return EXPERIENCE_BUILDER_MODULES;
}

export function getExperienceBuilderModuleDefinition(
  moduleId: ExperienceBuilderModuleId,
): ExperienceBuilderModuleDefinition {
  const module = EXPERIENCE_BUILDER_MODULE_MAP.get(moduleId);

  if (!module) {
    throw new Error(`Unknown builder module "${moduleId}".`);
  }

  return module;
}

export function getExperienceBuilderModuleByFileName(
  fileName: string,
): ExperienceBuilderModuleDefinition | undefined {
  return EXPERIENCE_BUILDER_FILE_MAP.get(fileName);
}

export function detectExperienceBuilderStructure(
  fileNames: string[],
): ExperienceBuilderStructure {
  return EXPERIENCE_TEMPLATE_CORE_FILE_NAMES.every((fileName) =>
    fileNames.includes(fileName),
  )
    ? "template"
    : "custom";
}

export function listExperienceBuilderModules(
  fileNames: string[],
): ExperienceBuilderModuleSelection[] {
  return EXPERIENCE_BUILDER_MODULES.filter((module) =>
    fileNames.includes(module.fileName),
  ).map((module) => ({
    id: module.id,
    title: module.title,
    fileName: module.fileName,
    description: module.description,
    builderVisibility: module.builderVisibility,
    railGroup: module.railGroup,
    required: module.required,
  }));
}

export function listVisibleExperienceBuilderModules(
  fileNames: string[],
): ExperienceBuilderModuleSelection[] {
  return listExperienceBuilderModules(fileNames).filter(
    (module) => module.builderVisibility === "visible",
  );
}

export function listAdvancedExperienceBuilderModules(
  fileNames: string[],
): ExperienceBuilderModuleSelection[] {
  return listExperienceBuilderModules(fileNames).filter(
    (module) => module.builderVisibility === "advanced",
  );
}

export function listPrimaryExperienceBuilderModules(
  fileNames: string[],
): ExperienceBuilderModuleSelection[] {
  return listExperienceBuilderModules(fileNames).filter(
    (module) => module.railGroup === "primary",
  );
}

export function listSecondaryExperienceBuilderModules(
  fileNames: string[],
): ExperienceBuilderModuleSelection[] {
  return listExperienceBuilderModules(fileNames).filter(
    (module) => module.railGroup === "secondary",
  );
}
