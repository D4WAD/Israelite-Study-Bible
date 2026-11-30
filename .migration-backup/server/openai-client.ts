import OpenAI from "openai";

export class AIConfigurationError extends Error {
  readonly status = 503;
  readonly code = "AI_NOT_CONFIGURED";

  constructor() {
    super("AI features are unavailable because the OpenAI connection is not configured. Please contact the app administrator.");
    this.name = "AIConfigurationError";
  }
}

export function getOpenAIOptions(env: NodeJS.ProcessEnv = process.env) {
  const managedKey = env.AI_INTEGRATIONS_OPENAI_API_KEY?.trim();
  const managedURL = env.AI_INTEGRATIONS_OPENAI_BASE_URL?.trim();
  const directKey = env.OPENAI_API_KEY?.trim();

  if (managedKey && managedURL) {
    return { apiKey: managedKey, baseURL: managedURL };
  }
  // A personal OpenAI key must never be sent to the managed gateway.
  if (directKey) {
    return { apiKey: directKey, baseURL: "https://api.openai.com/v1" };
  }
  throw new AIConfigurationError();
}

/**
 * Delay SDK initialization until a feature actually uses it, so optional AI
 * credentials cannot prevent the Bible reader and other core routes booting.
 */
export function createLazyOpenAIClient(): OpenAI {
  let client: OpenAI | undefined;
  return new Proxy({} as OpenAI, {
    get(_target, property) {
      client ??= new OpenAI(getOpenAIOptions());
      const value = Reflect.get(client, property, client);
      return typeof value === "function" ? value.bind(client) : value;
    },
  });
}
