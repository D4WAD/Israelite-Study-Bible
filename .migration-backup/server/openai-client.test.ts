import assert from "node:assert/strict";
import { test } from "node:test";
import { AIConfigurationError, createLazyOpenAIClient, getOpenAIOptions } from "./openai-client";

test("missing and partial configuration produce an explicit service-unavailable error", () => {
  for (const env of [{}, { AI_INTEGRATIONS_OPENAI_API_KEY: "test-managed" }, { AI_INTEGRATIONS_OPENAI_BASE_URL: "https://gateway.invalid" }]) {
    assert.throws(() => getOpenAIOptions(env), (error: unknown) =>
      error instanceof AIConfigurationError && error.status === 503 && error.code === "AI_NOT_CONFIGURED");
  }
});

test("complete managed configuration takes priority", () => {
  assert.deepEqual(getOpenAIOptions({
    AI_INTEGRATIONS_OPENAI_API_KEY: "test-managed",
    AI_INTEGRATIONS_OPENAI_BASE_URL: "https://gateway.invalid",
    OPENAI_API_KEY: "test-direct",
  }), { apiKey: "test-managed", baseURL: "https://gateway.invalid" });
});

test("direct credentials never use an orphaned managed gateway URL", () => {
  assert.deepEqual(getOpenAIOptions({
    OPENAI_API_KEY: "test-direct",
    AI_INTEGRATIONS_OPENAI_BASE_URL: "https://gateway.invalid",
  }), { apiKey: "test-direct", baseURL: "https://api.openai.com/v1" });
});

test("creating a lazy client does not require credentials", () => {
  assert.doesNotThrow(() => createLazyOpenAIClient());
});
