import type { ActionData, PageData } from "../../../../routes/builder/$types";

export type ExperienceBuilderData = PageData;
export type ExperienceBuilderForm = ActionData;
export type BuilderExperience = PageData["experiences"][number];
export type BuilderModule = BuilderExperience["modules"][number];
