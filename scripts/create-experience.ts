import { createExperienceScaffold } from "../src/lib/experiences/scaffold.server";

const argv = process.argv;

function getArg(flag: string): string | undefined {
  const index = argv.indexOf(flag);

  if (index === -1) {
    return undefined;
  }

  return argv[index + 1];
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
