export type LogLevel = 'info' | 'warn' | 'error' | 'debug';

function shouldLog(level: LogLevel): boolean {
  const threshold = process.env.CBX_QE_LOG_LEVEL ?? 'info';
  const order: Record<LogLevel, number> = {
    error: 0,
    warn: 1,
    info: 2,
    debug: 3
  };
  return order[level] <= (order[threshold as LogLevel] ?? 2);
}

export function log(level: LogLevel, message: string, details?: unknown): void {
  if (!shouldLog(level)) {
    return;
  }

  const timestamp = new Date().toISOString();
  if (details) {
    console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`, details);
  } else {
    console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`);
  }
}

export const info = (message: string, details?: unknown): void => log('info', message, details);
export const warn = (message: string, details?: unknown): void => log('warn', message, details);
export const error = (message: string, details?: unknown): void => log('error', message, details);
export const debug = (message: string, details?: unknown): void => log('debug', message, details);
