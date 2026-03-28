import {
  type Config,
  createOpencode,
  createOpencodeClient,
  type OpencodeClient,
} from "$lib/opencode/index.server";

const LOCAL_OPENCODE_HOSTNAME = "127.0.0.1";
const LOCAL_OPENCODE_PORT = 4096;

// The app owns one local OpenCode runtime per server process so UI actions can
// share provider auth and server state without spawning a new instance each time.
const LOCAL_OPENCODE_CONFIG = {
  permission: {
    edit: "allow",
    bash: "allow",
    webfetch: "deny",
    external_directory: "deny",
  },
  share: "manual",
} as const satisfies Config;

interface LocalOpencodeRuntime {
  client: OpencodeClient;
  server: {
    close(): void;
    url: string;
  };
}

interface LocalOpencodeRuntimeState {
  cleanupRegistered: boolean;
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

async function createLocalOpencodeRuntime(): Promise<LocalOpencodeRuntime> {
  try {
    return await createOpencode({
      hostname: LOCAL_OPENCODE_HOSTNAME,
      port: LOCAL_OPENCODE_PORT,
      config: LOCAL_OPENCODE_CONFIG,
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

export async function getLocalOpencodeRuntime(): Promise<LocalOpencodeRuntime> {
  registerCleanup();

  const state = getState();

  // Reuse the same startup promise across requests to avoid races during the
  // first concurrent loads hitting /opencode.
  state.runtimePromise ??= createLocalOpencodeRuntime().catch((error) => {
    state.runtimePromise = undefined;
    throw error;
  });

  return state.runtimePromise;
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
  config: LOCAL_OPENCODE_CONFIG,
  hostname: LOCAL_OPENCODE_HOSTNAME,
  port: LOCAL_OPENCODE_PORT,
};
