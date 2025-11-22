// Reusable pino logger configuration
// npm install pino rotating-file-stream  
// Exports a factory that returns a pino logger which writes to both stdout and
// a daily-rotated file under ../logs/app.log. Uses rotating-file-stream.
// Usage: const createLogger = require('./pinologconfig'); const logger = createLogger(options);

const fs = require('fs');
const path = require('path');
const pino = require('pino');
const rfs = require('rotating-file-stream');
const { Writable } = require('stream');

// Multi-writable stream that forwards every chunk to multiple streams
  module.exports = function createLogger(opts = {}) {
    const currentFolder = opts.currentFolder || path.resolve(__dirname);
    const logsDir = opts.logsDir || path.join(currentFolder, '..', 'logs');

    // Ensure logs directory exists
    fs.mkdirSync(logsDir, { recursive: true });

    // Rotating file stream for persistent logs
    const rotatingStream = rfs.createStream(opts.fileName || 'app.log', {
      interval: opts.interval || '1d',
      path: logsDir,
      maxFiles: opts.maxFiles || 7,
    });

    const level = opts.level || process.env.LOG_LEVEL || 'info';

    // Logger that writes to stdout (pino default writes to process.stdout)
    // In development, prefer pretty-printed stdout for readability.
    // Force no-pretty in production regardless of opts.
    const envIsProd = process.env.NODE_ENV === 'production';
    const usePretty = envIsProd ? false : (opts.pretty !== undefined ? opts.pretty : (process.env.NODE_ENV !== 'production'));
    let loggerStd;
    if (usePretty) {
      // Use pino-pretty as a transport for stdout
      // We'll require it lazily so production without the package still works if not enabled.
      let pretty;
      try {
        pretty = require('pino-pretty');
      } catch (e) {
        // If pino-pretty is not installed, fall back to plain pino
        loggerStd = pino({ level });
      }
      if (pretty) {
        // Merge default prettyOptions with any provided via opts.prettyOptions
        const defaultPrettyOpts = { colorize: true, translateTime: 'SYS:standard', ignore: 'pid,hostname' };
        const prettyOpts = Object.assign({}, defaultPrettyOpts, opts.prettyOptions || {});
        const prettyTransport = pretty(prettyOpts);
        // pino can accept a destination stream; we pipe through pretty transport
        const prettyStream = { write: (chunk) => prettyTransport.write(chunk) };
        loggerStd = pino({ level }, prettyStream);
      }
    } else {
      loggerStd = pino({ level });
    }

    // Logger that writes to the rotating file stream. pino accepts a stream-like
    // object with a write method as destination. We forward chunks to the rotating stream.
    const fileDest = { write: (chunk) => rotatingStream.write(chunk) };
    // Use ISO timestamps for file logs so `time` is human-readable (e.g. 2025-11-23T...Z)
    const loggerFile = pino({ level, timestamp: pino.stdTimeFunctions.isoTime }, fileDest);

    // Wrapper that forwards calls to both loggers so both stdout and file are written.
    const levels = ['fatal', 'error', 'warn', 'info', 'debug', 'trace'];
    const wrapper = {};

    levels.forEach((lvl) => {
      wrapper[lvl] = (...args) => {
        try { loggerStd[lvl](...args); } catch (e) { /* ignore */ }
        try { loggerFile[lvl](...args); } catch (e) { /* ignore */ }
      };
    });

    // expose child for structured child loggers (creates child on both underlying loggers)
    wrapper.child = (obj) => {
      const childStd = loggerStd.child ? loggerStd.child(obj) : loggerStd;
      const childFile = loggerFile.child ? loggerFile.child(obj) : loggerFile;
      const childWrapper = {};
      levels.forEach((lvl) => { childWrapper[lvl] = (...args) => { childStd[lvl](...args); childFile[lvl](...args); }; });
      childWrapper.child = (o) => wrapper.child(Object.assign({}, obj, o));
      return childWrapper;
    };

    return wrapper;
  };
