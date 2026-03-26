import { ensureOpenRouterAccess } from "./openrouter-auth.server";
import { getLocalOpencodeClient } from "./local-instance.server";

export interface OpencodePromptResult {
  answer: string;
  changedFiles: string[];
}

function getText(parts: Array<{ type: string; text?: string }>) {
  return parts
    .filter((part) => part.type === "text" && typeof part.text === "string")
    .map((part) => part.text)
    .join("\n")
    .trim();
}

export async function runOpencodePrompt(
  title: string,
  prompt: string,
): Promise<OpencodePromptResult> {
  await ensureOpenRouterAccess();
  const client = await getLocalOpencodeClient();

  const session = await client.session.create({
    body: { title },
  });

  if (!session.data) {
    throw new Error("OpenCode session could not be created.");
  }

  const result = await client.session.prompt({
    path: { id: session.data.id },
    body: {
      parts: [{ type: "text", text: prompt }],
    },
  });

  if (!result.data) {
    throw new Error("OpenCode returned no response.");
  }

  const diff = await client.session.diff({
    path: { id: session.data.id },
  });

  return {
    answer: getText(result.data.parts),
    changedFiles: (diff.data ?? []).map((entry) => entry.file),
  };
}
