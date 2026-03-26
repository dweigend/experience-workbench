export type ExperienceBuilderStructure =
  | "builder"
  | "legacy"
  | "hybrid"
  | "custom";

export type ExperienceBuilderModuleId =
  | "manifest"
  | "state"
  | "parameters"
  | "player"
  | "world"
  | "environment"
  | "settings"
  | "scene"
  | "config"
  | "shaders"
  | "postfx"
  | "audio"
  | "interactions"
  | "agents"
  | "ui"
  | "input"
  | "timeline"
  | "physics"
  | "assets";

export interface ExperienceBuilderModuleDefinition {
  id: ExperienceBuilderModuleId;
  title: string;
  fileName: string;
  description: string;
  required: boolean;
  canAdd: boolean;
  rules: string[];
}

export interface ExperienceBuilderModuleSelection {
  id: ExperienceBuilderModuleId;
  title: string;
  fileName: string;
  description: string;
  required: boolean;
}

const EXPERIENCE_BUILDER_MODULES: ExperienceBuilderModuleDefinition[] = [
  {
    id: "manifest",
    title: "Contract",
    fileName: "manifest.ts",
    description: "Identity, version, defaults, and lifecycle wiring.",
    required: true,
    canAdd: false,
    rules: [
      "Treat manifest.ts as the contract between the experience and the platform.",
      "Keep exports valid and lifecycle references intact.",
      "Do not move runtime logic into manifest.ts.",
    ],
  },
  {
    id: "state",
    title: "State",
    fileName: "state.ts",
    description: "Mutable runtime state shape for the experience.",
    required: true,
    canAdd: false,
    rules: [
      "Keep state.ts focused on runtime state types and related helpers only.",
      "Do not add side effects or scene mutations here.",
    ],
  },
  {
    id: "parameters",
    title: "Parameters",
    fileName: "parameters.ts",
    description: "Parameter definitions and grouping for the UI contract.",
    required: true,
    canAdd: false,
    rules: [
      "Keep parameters.ts limited to parameter definitions and related metadata.",
      "Do not add runtime logic or direct scene mutations here.",
    ],
  },
  {
    id: "player",
    title: "Player",
    fileName: "player.ts",
    description: "Player setup, movement tuning, and input forwarding.",
    required: true,
    canAdd: false,
    rules: [
      "Keep player.ts focused on player config and input mapping.",
      "Do not add world generation, fog, sky, or post-processing logic here.",
    ],
  },
  {
    id: "world",
    title: "World",
    fileName: "world.ts",
    description: "Geometry, chunking, terrain, instancing, and world updates.",
    required: true,
    canAdd: false,
    rules: [
      "Keep world.ts focused on geometry, generation, and world runtime updates.",
      "Do not add fog, sky, clouds, or post-processing logic here.",
    ],
  },
  {
    id: "environment",
    title: "Environment",
    fileName: "environment.ts",
    description: "Fog, sky, lights, clouds, water, and atmosphere.",
    required: true,
    canAdd: false,
    rules: [
      "Keep environment.ts focused on atmospheric and scene ambience systems.",
      "Do not add terrain generation or player-specific logic here.",
    ],
  },
  {
    id: "settings",
    title: "Settings",
    fileName: "settings.ts",
    description: "Route parameter ids to the responsible runtime modules.",
    required: true,
    canAdd: false,
    rules: [
      "Keep settings.ts as a routing layer for parameter changes.",
      "Prefer delegating work to world, environment, player, or extension modules.",
    ],
  },
  {
    id: "scene",
    title: "Legacy Scene",
    fileName: "scene.ts",
    description: "Legacy scene orchestration for older experiences.",
    required: false,
    canAdd: false,
    rules: [
      "Keep scene.ts focused on scene setup, tick, and disposal for legacy experiences.",
      "Avoid turning it into a catch-all file for every subsystem.",
    ],
  },
  {
    id: "config",
    title: "Legacy Config",
    fileName: "config.ts",
    description: "Legacy authored defaults and tuning values.",
    required: false,
    canAdd: false,
    rules: [
      "Keep config.ts limited to authored defaults and config values.",
      "Do not move runtime behavior or scene mutations into config.ts.",
    ],
  },
  {
    id: "shaders",
    title: "Shaders",
    fileName: "shaders.ts",
    description: "TSL shader imports, material factories, and uniform helpers.",
    required: true,
    canAdd: false,
    rules: [
      "Keep shaders.ts focused on TSL shader imports, materials, and uniform helpers.",
      "Do not embed scene orchestration or player logic here.",
    ],
  },
  {
    id: "postfx",
    title: "PostFX",
    fileName: "postfx.ts",
    description: "Post-processing pipeline and runtime tuning.",
    required: false,
    canAdd: true,
    rules: [
      "Keep postfx.ts focused on render pipeline and post-processing behavior only.",
      "Do not move world generation or player input logic into postfx.ts.",
    ],
  },
  {
    id: "audio",
    title: "Audio",
    fileName: "audio.ts",
    description: "Ambient audio, reactive sound, and cleanup.",
    required: false,
    canAdd: true,
    rules: [
      "Keep audio.ts focused on audio setup, updates, and cleanup.",
      "Do not move world generation or UI composition into audio.ts.",
    ],
  },
  {
    id: "interactions",
    title: "Interactions",
    fileName: "interactions.ts",
    description:
      "Pickups, triggers, scripted responses, and interaction state.",
    required: false,
    canAdd: true,
    rules: [
      "Keep interactions.ts focused on interaction rules and runtime handling.",
      "Do not move world rendering or shader code into interactions.ts.",
    ],
  },
  {
    id: "agents",
    title: "Agents",
    fileName: "agents.ts",
    description: "Autonomous actors and their runtime behavior.",
    required: false,
    canAdd: true,
    rules: [
      "Keep agents.ts focused on autonomous runtime actors.",
      "Do not place player input handling or shader code here.",
    ],
  },
  {
    id: "ui",
    title: "UI",
    fileName: "ui.ts",
    description: "HUD, overlays, labels, and presentation helpers.",
    required: false,
    canAdd: true,
    rules: [
      "Keep ui.ts focused on HUD and presentation helpers.",
      "Do not move world generation or audio logic into ui.ts.",
    ],
  },
  {
    id: "input",
    title: "Input",
    fileName: "input.ts",
    description: "Special control handling beyond the default player path.",
    required: false,
    canAdd: true,
    rules: [
      "Keep input.ts focused on custom input interpretation and mapping.",
      "Do not add world generation or shader logic here.",
    ],
  },
  {
    id: "timeline",
    title: "Timeline",
    fileName: "timeline.ts",
    description: "Phases, sequences, and time-based progression.",
    required: false,
    canAdd: true,
    rules: [
      "Keep timeline.ts focused on sequencing and staged runtime flow.",
      "Do not add rendering or player implementation details here.",
    ],
  },
  {
    id: "physics",
    title: "Physics",
    fileName: "physics.ts",
    description: "Custom simulation, collision, and force logic.",
    required: false,
    canAdd: true,
    rules: [
      "Keep physics.ts focused on simulation and collision behavior.",
      "Do not mix shader or UI concerns into physics.ts.",
    ],
  },
  {
    id: "assets",
    title: "Assets",
    fileName: "assets.ts",
    description: "Asset loading, caches, and shared resource helpers.",
    required: false,
    canAdd: true,
    rules: [
      "Keep assets.ts focused on loading and resource helpers.",
      "Do not place runtime scene orchestration into assets.ts.",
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
  const hasBuilderCore =
    fileNames.includes("state.ts") &&
    fileNames.includes("parameters.ts") &&
    fileNames.includes("world.ts") &&
    fileNames.includes("environment.ts") &&
    fileNames.includes("shaders.ts");
  const hasLegacyCore =
    fileNames.includes("scene.ts") || fileNames.includes("config.ts");

  if (hasBuilderCore && hasLegacyCore) return "hybrid";
  if (hasBuilderCore) return "builder";
  if (hasLegacyCore) return "legacy";
  return "custom";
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
    required: module.required,
  }));
}

export function listAddableExperienceBuilderModules(
  fileNames: string[],
): ExperienceBuilderModuleSelection[] {
  return EXPERIENCE_BUILDER_MODULES.filter(
    (module) => module.canAdd && !fileNames.includes(module.fileName),
  ).map((module) => ({
    id: module.id,
    title: module.title,
    fileName: module.fileName,
    description: module.description,
    required: module.required,
  }));
}

export function createExperienceBuilderModuleStub(
  moduleId: ExperienceBuilderModuleId,
): string {
  const module = getExperienceBuilderModuleDefinition(moduleId);

  return [
    `// ${module.fileName} — ${module.title}`,
    "//",
    `// ${module.description}`,
    "// Add focused implementation here and wire it into the experience when needed.",
    "",
    "export {};",
    "",
  ].join("\n");
}
