// Owns the per-process local OpenCode runtime. This file keeps runtime startup,
// takeover, disposal, and status checks in one place so higher-level prompt
// helpers can depend on a single stable runtime boundary.

import {
  type Config,
  createOpencode,
  createOpencodeClient,
  type OpencodeClient,
} from "$lib/opencode/index.server";
import { buildRuntimeConfig } from "./opencode-runtime-config.server";
import {
  readOpencodeSettings,
  type OpencodeSettings,
} from "./opencode-settings-store.server";

const LOCAL_OPENCODE_HOSTNAME = "127.0.0.1";

function createStablePortOffset(seed: string) {
  let hash = 0;

  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }

  return hash % 400;
}

// Derive a stable port from the working directory so parallel local projects
// can avoid colliding without introducing a separate port registry.
const LOCAL_OPENCODE_PORT = 4600 + createStablePortOffset(process.cwd());

// The app owns one local OpenCode runtime per server process so UI actions can
// share provider auth and server state without spawning a new instance each time.
interface LocalOpencodeRuntime {
  client: OpencodeClient;
  server: {
    close(): void;
    url: string;
  };
}

interface LocalOpencodeRuntimeState {
  cleanupRegistered: boolean;
  configSignature?: string;
  runtimePromise?: Promise<LocalOpencodeRuntime>;
}

declare global {
  var __experienceBenchOpencode: LocalOpencodeRuntimeState | undefined;
}

function getState(): LocalOpencodeRuntimeState {
  globalThis.__experienceBenchOpencode ??= {
    cleanupRegistered: false,
  };

  return globalThis.__experienceBenchOpencode;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown OpenCode error.";
}

function registerCleanup() {
  const state = getState();

  if (state.cleanupRegistered) {
    return;
  }

  const dispose = () => {
    const runtimePromise = state.runtimePromise;
    state.runtimePromise = undefined;

    if (!runtimePromise) {
      return;
    }

    void runtimePromise
      .then((runtime) => runtime.server.close())
      .catch(() => undefined);
  };

  process.once("exit", dispose);
  process.once("SIGINT", dispose);
  process.once("SIGTERM", dispose);

  state.cleanupRegistered = true;
}

function serializeConfig(config: Config) {
  return JSON.stringify(config);
}

async function disposeRuntime(runtimePromise?: Promise<LocalOpencodeRuntime>) {
  if (!runtimePromise) {
    return;
  }

  const runtime = await runtimePromise.catch(() => null);

  if (!runtime) {
    return;
  }

  await runtime.client.instance.dispose().catch(() => undefined);
  runtime.server.close();
}

async function createLocalOpencodeRuntime(
  config: Config,
  allowTakeover = true,
): Promise<LocalOpencodeRuntime> {
  try {
    return await createOpencode({
      hostname: LOCAL_OPENCODE_HOSTNAME,
      port: LOCAL_OPENCODE_PORT,
      config,
    });
  } catch (error) {
    const message = getErrorMessage(error);

    if (
      !message.includes(`Failed to start server on port ${LOCAL_OPENCODE_PORT}`)
    ) {
      throw error;
    }

    const client = createOpencodeClient({
      baseUrl: `http://${LOCAL_OPENCODE_HOSTNAME}:${LOCAL_OPENCODE_PORT}`,
      directory: process.cwd(),
    });

    await client.session.list();

    if (allowTakeover) {
      // Replace an incompatible leftover runtime with the config this app
      // process expects, but only attempt takeover once.
      await client.instance.dispose().catch(() => undefined);
      return createLocalOpencodeRuntime(config, false);
    }

    return {
      client,
      server: {
        close() {
          // The process did not spawn this runtime, so it must not shut it down.
        },
        url: `http://${LOCAL_OPENCODE_HOSTNAME}:${LOCAL_OPENCODE_PORT}`,
      },
    };
  }
}

export async function ensureLocalOpencodeRuntime(
  settings?: OpencodeSettings,
): Promise<LocalOpencodeRuntime> {
  registerCleanup();

  const state = getState();
  const resolvedSettings = settings ?? (await readOpencodeSettings());
  const config = await buildRuntimeConfig(resolvedSettings);
  const nextSignature = serializeConfig(config);

  if (state.runtimePromise && state.configSignature === nextSignature) {
    return state.runtimePromise;
  }

  // Recreate the runtime only when the effective config changes, so normal UI
  // actions can reuse the running process and provider auth state.
  const previousRuntime = state.runtimePromise;
  state.runtimePromise = undefined;
  state.configSignature = undefined;

  await disposeRuntime(previousRuntime);

  state.configSignature = nextSignature;
  state.runtimePromise = createLocalOpencodeRuntime(config).catch((error) => {
    state.runtimePromise = undefined;
    state.configSignature = undefined;
    throw error;
  });

  return state.runtimePromise;
}

export async function getLocalOpencodeRuntime(): Promise<LocalOpencodeRuntime> {
  return ensureLocalOpencodeRuntime();
}

export async function getLocalOpencodeClient(): Promise<OpencodeClient> {
  const runtime = await getLocalOpencodeRuntime();
  return runtime.client;
}

export interface LocalOpencodeStatus {
  directory: string;
  error?: string;
  hostname: string;
  port: number;
  ready: boolean;
  sessionCount: number;
  url?: string;
}

export async function getLocalOpencodeStatus(): Promise<LocalOpencodeStatus> {
  try {
    const runtime = await getLocalOpencodeRuntime();
    const sessions = await runtime.client.session.list();

    return {
      directory: process.cwd(),
      hostname: LOCAL_OPENCODE_HOSTNAME,
      port: LOCAL_OPENCODE_PORT,
      ready: true,
      sessionCount: sessions.data?.length ?? 0,
      url: runtime.server.url,
    };
  } catch (error) {
    return {
      directory: process.cwd(),
      error: getErrorMessage(error),
      hostname: LOCAL_OPENCODE_HOSTNAME,
      port: LOCAL_OPENCODE_PORT,
      ready: false,
      sessionCount: 0,
    };
  }
}

export const localOpencodeRuntime = {
  hostname: LOCAL_OPENCODE_HOSTNAME,
  port: LOCAL_OPENCODE_PORT,
};
