import type { McpStatus } from "$lib/opencode/index.server";

import {
  ensureLocalOpencodeRuntime,
  getLocalOpencodeClient,
} from "./local-instance.server";
import { OPENROUTER_PROVIDER_ID } from "./openrouter-config.server";
import { readOpenRouterCredentialSecret } from "./openrouter-secret-store.server";
import type { OpencodeSettings } from "./opencode-settings-store.server";

export async function syncOpencodeRuntimeSettings(settings: OpencodeSettings) {
  await ensureLocalOpencodeRuntime(settings);
  const client = await getLocalOpencodeClient();
  const storedCredential = await readOpenRouterCredentialSecret().catch(
    () => null,
  );

  if (storedCredential) {
    await client.auth.set({
      body: {
        key: storedCredential.apiKey,
        type: "api",
      },
      path: {
        id: OPENROUTER_PROVIDER_ID,
      },
    });
  }

  if (settings.mcp.serverName) {
    if (settings.mcp.enabled && settings.mcp.autoConnect) {
      await client.mcp.connect({
        path: {
          name: settings.mcp.serverName,
        },
      });
    }

    if (!settings.mcp.enabled) {
      await client.mcp
        .disconnect({
          path: {
            name: settings.mcp.serverName,
          },
        })
        .catch(() => undefined);
    }
  }
}

export async function getOpencodeMcpStatus(): Promise<
  Record<string, McpStatus>
> {
  try {
    const client = await getLocalOpencodeClient();
    const result = await client.mcp.status();
    return result.data ?? {};
  } catch {
    return {};
  }
}
