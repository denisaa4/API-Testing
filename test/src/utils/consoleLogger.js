import { createWriteStream, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

/**
 * Logger - Captures debug, info, and error output to a file
 * Provides structured logging with levels: DEBUG, INFO, ERROR
 */
class Logger {
    constructor() {
        this.logStream = null;
        this.originalConsole = {
            log: console.log,
            error: console.error,
            info: console.info,
            debug: console.debug
        };
        this.isInitialized = false;
        this.logPath = null;
    }

    /**
     * Initialize the logger with a specific log file
     * @param {string} logFileName - Name of the log file (without path)
     * @param {string} logDir - Directory for log files (default: reports/logs)
     */
    init(logFileName, logDir = join(process.cwd(), 'reports', 'logs')) {
        if (this.isInitialized) {
            this.originalConsole.info('[Logger] Already initialized');
            return;
        }

        // Ensure log directory exists
        if (!existsSync(logDir)) {
            mkdirSync(logDir, { recursive: true });
        }

        this.logPath = join(logDir, logFileName);
        this.logStream = createWriteStream(this.logPath, { flags: 'w' });

        // Write header
        const header = [
            '='.repeat(100),
            `TEST EXECUTION LOG - ${new Date().toISOString()}`,
            '='.repeat(100),
            ''
        ].join('\n');
        this.logStream.write(header + '\n');

        // Override console methods
        this._overrideConsole();
        this.isInitialized = true;

        this.info(`Logging initialized: ${this.logPath}`);
    }

    /**
     * Override console methods to capture output
     */
    _overrideConsole() {
        const self = this;

        // console.debug -> DEBUG level (detailed trace info)
        console.debug = (...args) => {
            self._writeToLog('DEBUG', args);
            self.originalConsole.debug(...args);
        };

        // console.log -> INFO level (general info, mapped for compatibility)
        console.log = (...args) => {
            self._writeToLog('INFO', args);
            self.originalConsole.log(...args);
        };

        // console.info -> INFO level (important milestones)
        console.info = (...args) => {
            self._writeToLog('INFO', args);
            self.originalConsole.info(...args);
        };

        // console.error -> ERROR level (errors and failures)
        console.error = (...args) => {
            self._writeToLog('ERROR', args);
            self.originalConsole.error(...args);
        };
    }

    /**
     * Write formatted output to log file
     * @param {string} level - Log level (DEBUG, INFO, ERROR)
     * @param {Array} args - Arguments passed to console method
     */
    _writeToLog(level, args) {
        if (!this.logStream) return;

        const timestamp = new Date().toISOString();
        const formattedArgs = args.map(arg => {
            if (typeof arg === 'object') {
                try {
                    return JSON.stringify(arg, null, 2);
                } catch (e) {
                    return String(arg);
                }
            }
            return String(arg);
        }).join(' ');

        const logLine = `[${timestamp}] [${level.padEnd(5)}] ${formattedArgs}\n`;
        this.logStream.write(logLine);
    }

    /**
     * Direct logging methods for explicit level control
     */
    debug(...args) {
        this._writeToLog('DEBUG', args);
        this.originalConsole.debug(...args);
    }

    info(...args) {
        this._writeToLog('INFO', args);
        this.originalConsole.info(...args);
    }

    error(...args) {
        this._writeToLog('ERROR', args);
        this.originalConsole.error(...args);
    }

    /**
     * Restore original console methods and close log stream
     */
    close() {
        if (!this.isInitialized) return;

        // Write footer
        const footer = [
            '',
            '='.repeat(100),
            `END OF LOG - ${new Date().toISOString()}`,
            '='.repeat(100)
        ].join('\n');
        this.logStream.write(footer + '\n');

        // Restore original console
        console.log = this.originalConsole.log;
        console.error = this.originalConsole.error;
        console.info = this.originalConsole.info;
        console.debug = this.originalConsole.debug;

        // Close stream
        this.logStream.end();
        this.logStream = null;
        this.isInitialized = false;

        this.originalConsole.info(`[Logger] Closed. Log file: ${this.logPath}`);
    }
}

// Export singleton instance
const logger = new Logger();
export default logger;
