import type { ActionData, PageData } from "../../../routes/builder/$types";

export type BuilderPageData = PageData;
export type BuilderPageForm = ActionData;
export type BuilderExperience = PageData["experiences"][number];
export type BuilderModule = BuilderExperience["modules"][number];
export type BuilderPanelTab = "controls" | "code";
export type BuilderSelectedExperience = NonNullable<PageData["selectedExperience"]>;
export type BuilderSelectedModule = NonNullable<PageData["selectedModule"]>;
export type BuilderSelectedModuleSource = NonNullable<PageData["selectedModuleSource"]>;

export interface BuilderPromptKeyword {
	id: string;
	label: string;
}

export interface BuilderControlDefinition {
	id: string;
	label: string;
	min: number;
	max: number;
	step: number;
	value: number;
	fractionDigits?: number;
	unit?: string;
}

export interface BuilderLogEntry {
	id: string;
	timestamp: string;
	message: string;
}

export interface BuilderVersionEntry {
	id: string;
	label: string;
	summary: string;
	current?: boolean;
}
