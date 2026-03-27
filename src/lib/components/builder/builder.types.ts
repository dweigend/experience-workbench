import type { ActionData, PageData } from "../../../routes/builder/$types";

export type BuilderPageData = PageData;
export type BuilderPageForm = ActionData;
export type BuilderExperience = PageData["experiences"][number];
export type BuilderModule = BuilderExperience["modules"][number];
