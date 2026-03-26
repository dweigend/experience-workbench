export type OpenRouterCredentialIssue =
  | "invalid"
  | "missing"
  | "storage"
  | "sync"
  | "validation";

const ISSUE_MESSAGES: Record<OpenRouterCredentialIssue, string> = {
  invalid:
    "The stored OpenRouter API key is invalid. Please enter a new key.",
  missing:
    "No OpenRouter API key is stored. Please add one before using OpenCode.",
  storage:
    "The OpenRouter API key could not be stored securely on the server.",
  sync: "The OpenRouter API key could not be connected to the local OpenCode instance.",
  validation:
    "The OpenRouter API key could not be validated right now. Please try again.",
};

export class OpenRouterCredentialError extends Error {
  issue: OpenRouterCredentialIssue;

  constructor(issue: OpenRouterCredentialIssue, message = ISSUE_MESSAGES[issue]) {
    super(message);
    this.name = "OpenRouterCredentialError";
    this.issue = issue;
  }
}

export function isOpenRouterCredentialError(
  error: unknown,
): error is OpenRouterCredentialError {
  return error instanceof OpenRouterCredentialError;
}
