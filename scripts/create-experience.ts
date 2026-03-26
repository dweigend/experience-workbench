import { createExperienceScaffold } from "../src/lib/experiences/scaffold.server";

function getArg(flag: string): string | undefined {
	const index = Bun.argv.indexOf(flag);

	if (index === -1) {
		return undefined;
	}

	return Bun.argv[index + 1];
}

const title = getArg("--title");
const keywords = getArg("--keywords");
const author = getArg("--author");

if (!title) {
	console.error(
		'Usage: bun scripts/create-experience.ts --title "My Experience" [--keywords "fog, neon"] [--author "Name"]',
	);
	process.exit(1);
}

const created = await createExperienceScaffold({
	title,
	keywords,
	author,
});

console.log(JSON.stringify(created, null, 2));
