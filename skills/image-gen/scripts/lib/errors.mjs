// 退出码是 CLI 对调用方（agent）的契约，改动需同步 SKILL.md。
export const EXIT = {
  OK: 0,
  UNEXPECTED: 1,
  BAD_ARGS: 2,
  AUTH: 3,
  API: 4,
  TIMEOUT: 5,
  PARTIAL: 6,
};

export class CliError extends Error {
  constructor(message, { exitCode = EXIT.UNEXPECTED, code = 'unexpected', status, retryable = false } = {}) {
    super(message);
    this.exitCode = exitCode;
    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

export function toErrorJson(error) {
  return {
    code: error.code ?? 'unexpected',
    message: error.message,
    ...(error.status ? { status: error.status } : {}),
  };
}
