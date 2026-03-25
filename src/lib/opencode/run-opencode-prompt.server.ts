import { createOpencode } from "$lib/opencode/index.server";

const OPENCODE_CONFIG = {
  permission: {
    edit: "allow",
    bash: "allow",
    webfetch: "deny",
    external_directory: "deny",
  },
} as const;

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
  const opencode = await createOpencode({
    config: OPENCODE_CONFIG,
  });

  try {
    const session = await opencode.client.session.create({
      body: { title },
    });

    if (!session.data) {
      throw new Error("OpenCode session could not be created.");
    }

    const result = await opencode.client.session.prompt({
      path: { id: session.data.id },
      body: {
        parts: [{ type: "text", text: prompt }],
      },
    });

    if (!result.data) {
      throw new Error("OpenCode returned no response.");
    }

    const diff = await opencode.client.session.diff({
      path: { id: session.data.id },
    });

    return {
      answer: getText(result.data.parts),
      changedFiles: (diff.data ?? []).map((entry) => entry.file),
    };
  } finally {
    opencode.server.close();
  }
}
