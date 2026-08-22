type LogLevel = "debug" | "info" | "warn" | "error";

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const currentLevel: LogLevel =
  (process.env.LOG_LEVEL as LogLevel) ?? "info";

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel];
}

function formatMessage(level: LogLevel, context: string, message: string): string {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] ${level.toUpperCase()} [${context}] ${message}`;
}

export const logger = {
  debug(context: string, message: string, data?: unknown): void {
    if (!shouldLog("debug")) return;
    console.debug(formatMessage("debug", context, message), data ?? "");
  },

  info(context: string, message: string, data?: unknown): void {
    if (!shouldLog("info")) return;
    console.log(formatMessage("info", context, message), data ?? "");
  },

  warn(context: string, message: string, data?: unknown): void {
    if (!shouldLog("warn")) return;
    console.warn(formatMessage("warn", context, message), data ?? "");
  },

  error(context: string, message: string, err?: unknown): void {
    if (!shouldLog("error")) return;
    console.error(formatMessage("error", context, message), err ?? "");
  },
};
