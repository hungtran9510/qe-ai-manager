export class AssistantError extends Error {
  constructor(message: string, public readonly code: string = 'ASSISTANT_ERROR', public readonly cause?: unknown) {
    super(message);
    this.name = 'AssistantError';
  }
}

export class ConfigurationError extends AssistantError {
  constructor(message: string) {
    super(message, 'CONFIGURATION_ERROR');
  }
}

export class ConfluenceError extends AssistantError {
  constructor(message: string, cause?: unknown) {
    super(message, 'CONFLUENCE_ERROR', cause);
  }
}

export class DependencyError extends AssistantError {
  constructor(message: string, cause?: unknown) {
    super(message, 'DEPENDENCY_ERROR', cause);
  }
}
