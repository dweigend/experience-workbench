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

export interface ExperienceBuilderModuleDefinition {
  id: ExperienceBuilderModuleId;
  title: string;
  fileName: string;
  description: string;
  builderVisibility: ExperienceBuilderModuleVisibility;
  required: boolean;
  rules: string[];
}

export interface ExperienceBuilderModuleSelection {
  id: ExperienceBuilderModuleId;
  title: string;
  fileName: string;
  description: string;
  builderVisibility: ExperienceBuilderModuleVisibility;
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
    description: "World surface shape, terrain runtime, and terrain-local controls.",
    builderVisibility: "visible",
    required: true,
    rules: [
      "Keep terrain.ts focused on surface generation, terrain updates, and terrain-local controls.",
      "Do not add sky, fog, lights, audio, or post-processing ownership here.",
    ],
  },
  {
    id: "sky",
    title: "Sky",
    fileName: "sky.ts",
    description: "Backdrop, sky dome visuals, and sky-local controls.",
    builderVisibility: "visible",
    required: true,
    rules: [
      "Keep sky.ts focused on celestial backdrop visuals and sky-local controls.",
      "Do not create or own real light objects here.",
    ],
  },
  {
    id: "atmosphere",
    title: "Atmosphere",
    fileName: "atmosphere.ts",
    description: "Fog, air density, and atmosphere-local controls.",
    builderVisibility: "visible",
    required: true,
    rules: [
      "Keep atmosphere.ts focused on fog, haze, and atmosphere-local controls.",
      "Do not move terrain generation or light ownership into this file.",
    ],
  },
  {
    id: "materials",
    title: "Materials",
    fileName: "materials.ts",
    description: "Material selection, assignment, and material-local controls.",
    builderVisibility: "visible",
    required: true,
    rules: [
      "Keep materials.ts focused on material creation, assignment, and material-local controls.",
      "Prefer reusable material blocks from src/lib/library over inline custom runtime code.",
    ],
  },
  {
    id: "objects",
    title: "Objects",
    fileName: "objects.ts",
    description: "Placed scene content and object-local controls.",
    builderVisibility: "visible",
    required: true,
    rules: [
      "Keep objects.ts focused on placed content and object-local controls.",
      "Do not move atmosphere, lighting, or material factory ownership here.",
    ],
  },
  {
    id: "effects",
    title: "Effects",
    fileName: "effects.ts",
    description: "Transient visual effects and effects-local controls.",
    builderVisibility: "visible",
    required: true,
    rules: [
      "Keep effects.ts focused on transient visual effects and effects-local controls.",
      "Do not move core terrain, sky, or object placement behavior here.",
    ],
  },
  {
    id: "sounds",
    title: "Sounds",
    fileName: "sounds.ts",
    description: "Audio scene setup and sound-local controls.",
    builderVisibility: "visible",
    required: true,
    rules: [
      "Keep sounds.ts focused on audio setup, audio updates, and sound-local controls.",
      "Do not move visuals or gameplay ownership into this file.",
    ],
  },
  {
    id: "lights",
    title: "Lights",
    fileName: "lights.ts",
    description: "Real light objects, light rig updates, and light-local controls.",
    builderVisibility: "visible",
    required: true,
    rules: [
      "Keep lights.ts focused on real light objects and light-local controls.",
      "Do not move sky, fog, or material ownership here.",
    ],
  },
  {
    id: "manifest",
    title: "Manifest",
    fileName: "manifest.ts",
    description: "Hidden public contract and lifecycle orchestration for the experience.",
    builderVisibility: "advanced",
    required: true,
    rules: [
      "Treat manifest.ts as the hidden contract between the experience and the platform.",
      "Keep exports valid and lifecycle wiring intact.",
      "Do not move visible layer behavior into manifest.ts.",
    ],
  },
  {
    id: "state",
    title: "State",
    fileName: "state.ts",
    description: "Hidden shared kernel state and shared helper reads.",
    builderVisibility: "advanced",
    required: true,
    rules: [
      "Keep state.ts focused on shared state types and tiny helper reads only.",
      "Do not add scene mutations or visible layer behavior here.",
    ],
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
