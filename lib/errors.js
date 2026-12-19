export class ResearchSuiteError extends Error {
  constructor(code, message, options) {
    super(message, options);
    this.name = 'ResearchSuiteError';
    this.code = code;
  }
}

export function fail(code, message, options) {
  throw new ResearchSuiteError(code, message, options);
}

export function asResearchError(error, fallbackCode = 'RESEARCH_ERROR') {
  if (error instanceof ResearchSuiteError) return error;
  return new ResearchSuiteError(fallbackCode, error instanceof Error ? error.message : String(error), { cause: error });
}

export function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
