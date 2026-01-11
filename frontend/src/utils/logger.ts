/**
 * Frontend Logger Utility
 * Provides structured logging with levels, timestamps, and context
 */

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  context: string;
  message: string;
  data?: any;
}

class Logger {
  private static instance: Logger;
  private logs: LogEntry[] = [];
  private maxLogs = 1000; // Keep last 1000 logs in memory
  private isDevelopment: boolean;

  private constructor() {
    // Check if we're in development mode - defaults to true for safety
    try {
      this.isDevelopment = (import.meta as any).env?.DEV === true;
    } catch {
      this.isDevelopment = true;
    }
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private formatTimestamp(): string {
    const now = new Date();
    return now.toISOString();
  }

  private createLogEntry(
    level: LogLevel,
    context: string,
    message: string,
    data?: any
  ): LogEntry {
    return {
      timestamp: this.formatTimestamp(),
      level,
      context,
      message,
      data,
    };
  }

  private saveLog(entry: LogEntry): void {
    this.logs.push(entry);
    
    // Keep only the last N logs
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Store critical errors in localStorage for persistence
    if (entry.level === LogLevel.ERROR) {
      try {
        const errorLogs = JSON.parse(localStorage.getItem('app_error_logs') || '[]');
        errorLogs.push(entry);
        
        // Keep only last 50 errors
        if (errorLogs.length > 50) {
          errorLogs.shift();
        }
        
        localStorage.setItem('app_error_logs', JSON.stringify(errorLogs));
      } catch (e) {
        // Silently fail if localStorage is not available
      }
    }
  }

  private formatMessage(entry: LogEntry): string {
    const time = new Date(entry.timestamp).toLocaleTimeString();
    return `[${time}] [${entry.level}] [${entry.context}] ${entry.message}`;
  }

  private log(
    level: LogLevel,
    context: string,
    message: string,
    data?: any
  ): void {
    const entry = this.createLogEntry(level, context, message, data);
    this.saveLog(entry);

    const formattedMessage = this.formatMessage(entry);

    // Always log to console in development, only errors in production
    if (this.isDevelopment || level === LogLevel.ERROR || level === LogLevel.WARN) {
      switch (level) {
        case LogLevel.DEBUG:
          if (this.isDevelopment) {
            console.debug(formattedMessage, data || '');
          }
          break;
        case LogLevel.INFO:
          if (this.isDevelopment) {
            console.log(formattedMessage, data || '');
          }
          break;
        case LogLevel.WARN:
          console.warn(formattedMessage, data || '');
          break;
        case LogLevel.ERROR:
          console.error(formattedMessage, data || '');
          break;
      }
    }
  }

  debug(context: string, message: string, data?: any): void {
    this.log(LogLevel.DEBUG, context, message, data);
  }

  info(context: string, message: string, data?: any): void {
    this.log(LogLevel.INFO, context, message, data);
  }

  warn(context: string, message: string, data?: any): void {
    this.log(LogLevel.WARN, context, message, data);
  }

  error(context: string, message: string, error?: any): void {
    const errorData = error instanceof Error
      ? {
          name: error.name,
          message: error.message,
          stack: error.stack,
        }
      : error;
    
    this.log(LogLevel.ERROR, context, message, errorData);
  }

  // Get all logs
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  // Get logs by level
  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter((log) => log.level === level);
  }

  // Get logs by context
  getLogsByContext(context: string): LogEntry[] {
    return this.logs.filter((log) => log.context === context);
  }

  // Get error logs from localStorage
  getStoredErrorLogs(): LogEntry[] {
    try {
      return JSON.parse(localStorage.getItem('app_error_logs') || '[]');
    } catch {
      return [];
    }
  }

  // Clear all logs
  clearLogs(): void {
    this.logs = [];
    try {
      localStorage.removeItem('app_error_logs');
    } catch {
      // Silently fail
    }
  }

  // Export logs as text
  exportLogsAsText(): string {
    return this.logs
      .map((entry) => {
        const base = this.formatMessage(entry);
        return entry.data ? `${base}\nData: ${JSON.stringify(entry.data, null, 2)}` : base;
      })
      .join('\n\n');
  }

  // Export logs as JSON
  exportLogsAsJSON(): string {
    return JSON.stringify(this.logs, null, 2);
  }
}

// Export singleton instance
export const logger = Logger.getInstance();

// Export convenience functions for common contexts
export const createLogger = (context: string) => ({
  debug: (message: string, data?: any) => logger.debug(context, message, data),
  info: (message: string, data?: any) => logger.info(context, message, data),
  warn: (message: string, data?: any) => logger.warn(context, message, data),
  error: (message: string, error?: any) => logger.error(context, message, error),
});
