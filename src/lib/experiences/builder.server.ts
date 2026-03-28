import {
  detectExperienceBuilderStructure,
  listAdvancedExperienceBuilderModules,
  listExperienceBuilderModules,
  listVisibleExperienceBuilderModules,
  type ExperienceBuilderModuleSelection,
  type ExperienceBuilderStructure,
} from "./builder";
import { listExperienceWorkspaceOptions } from "./discovery.server";

export interface ExperienceBuilderWorkspaceOption {
  id: string;
  name: string;
  files: string[];
  modules: ExperienceBuilderModuleSelection[];
  visibleModules: ExperienceBuilderModuleSelection[];
  advancedModules: ExperienceBuilderModuleSelection[];
  structure: ExperienceBuilderStructure;
}

export async function listExperienceBuilderWorkspaceOptions(): Promise<
  ExperienceBuilderWorkspaceOption[]
> {
  const experiences = await listExperienceWorkspaceOptions();

  return experiences.map((experience) => ({
    ...experience,
    modules: listExperienceBuilderModules(experience.files),
    visibleModules: listVisibleExperienceBuilderModules(experience.files),
    advancedModules: listAdvancedExperienceBuilderModules(experience.files),
    structure: detectExperienceBuilderStructure(experience.files),
  }));
}
