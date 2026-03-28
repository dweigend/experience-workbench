import type {
  BuilderControlDefinition,
  BuilderLogEntry,
  BuilderPromptKeyword,
  BuilderVersionEntry,
} from "./builder.types";

export const builderPromptKeywords: BuilderPromptKeyword[] = [
  { id: "terrain", label: "#terrain" },
  { id: "sky", label: "#sky" },
  { id: "lights", label: "#lights" },
  { id: "materials", label: "#materials" },
];

export const builderControlDefinitions: BuilderControlDefinition[] = [
  {
    id: "grid-density",
    label: "Grid density",
    min: 0,
    max: 100,
    step: 1,
    value: 84,
    unit: "%",
  },
  {
    id: "bloom-intensity",
    label: "Bloom intensity",
    min: 0,
    max: 4,
    step: 0.1,
    value: 2.4,
    fractionDigits: 1,
  },
  {
    id: "exposure-level",
    label: "Exposure level",
    min: -2,
    max: 2,
    step: 0.1,
    value: 0,
    fractionDigits: 1,
  },
  {
    id: "neon-saturation",
    label: "Neon saturation",
    min: 0,
    max: 100,
    step: 1,
    value: 12,
    unit: "%",
  },
];

export const builderSystemLogEntries: BuilderLogEntry[] = [
  { id: "1", timestamp: "09:42:01", message: "Loaded terrain layer contract" },
  { id: "2", timestamp: "09:42:02", message: "Kernel state ready" },
  { id: "3", timestamp: "09:42:05", message: "Preview manifest resolved" },
  { id: "4", timestamp: "09:42:10", message: "Layer scope verified" },
  { id: "5", timestamp: "09:42:12", message: "Ready." },
];

export const builderVersionEntries: BuilderVersionEntry[] = [
  {
    id: "v1-2-4",
    label: "v1.2.4",
    summary: "Bloom adjust and exposure fix",
    current: true,
  },
  {
    id: "v1-2-3",
    label: "v1.2.3",
    summary: "Base fog density test",
  },
  {
    id: "v1-2-0",
    label: "v1.2.0",
    summary: "Initial scene commit",
  },
];
