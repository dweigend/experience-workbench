import CompassIcon from "@lucide/svelte/icons/compass";
import FileTextIcon from "@lucide/svelte/icons/file-text";
import WandSparklesIcon from "@lucide/svelte/icons/wand-sparkles";

export type WorkspaceNavigationIcon = typeof CompassIcon;

export interface WorkspaceNavigationItem {
	href: string;
	icon: WorkspaceNavigationIcon;
	isActive: boolean;
	title: string;
}

const WORKSPACE_NAVIGATION = [
	{
		href: "/",
		icon: CompassIcon,
		match: (pathname: string) => pathname === "/" || pathname.startsWith("/play/"),
		title: "Catalog",
	},
	{
		href: "/opencode",
		icon: WandSparklesIcon,
		match: (pathname: string) => pathname === "/opencode" || pathname.startsWith("/opencode/"),
		title: "OpenCode",
	},
	{
		href: "https://shadcn-svelte.com/blocks/sidebar",
		icon: FileTextIcon,
		match: () => false,
		title: "Docs",
	},
] as const;

export function getWorkspaceNavigation(pathname: string): WorkspaceNavigationItem[] {
	return WORKSPACE_NAVIGATION.map((item) => ({
		...item,
		isActive: item.match(pathname),
	}));
}
