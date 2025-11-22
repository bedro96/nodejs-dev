// Use promises API for simple file I/O
const { readFile, writeFile } = require('fs').promises;
const fs = require('fs');
const path = require('path');

// Get current folder path for file operations
const currentFolder = path.resolve(__dirname);

// Use a reusable pino logger config so other modules/apps can require it.
// The config lives in '../pinologconfig.js' and creates a logger that writes
// to stdout and to a daily-rotated file under ../logs/app.log.
// Install dependencies if you haven't already:
// npm install pino rotating-file-stream
const createLogger = require('../pinologconfig');
// Create a logger instance for this module. You can pass options if needed.
const logger = createLogger({ currentFolder });

// -----------------------------
// File paths
// -----------------------------
const file1Path = path.join(currentFolder, 'file1.txt');
const file2Path = path.join(currentFolder, 'file2.txt');

// Async file operations with structured logging
const asyncfileOps = async () => {
    try {
        // Log that we're about to read. Use structured fields for easier parsing by log collectors.
        logger.info({ file: file1Path }, 'Reading file1');

        // Read content from file1.txt
        const data1 = await readFile(file1Path, 'utf8');

        // Log the content length rather than raw content to avoid huge logs; include content when useful
        logger.info({ file: file1Path, length: data1.length }, 'Read complete');

        // Write content into file2.txt
        await writeFile(file2Path, data1, 'utf8');
        logger.info({ file: file2Path }, 'Wrote content to file2');
    } catch (err) {
        // Use structured error logging
        logger.error({ err, file1: file1Path, file2: file2Path }, 'Error during file operations');
    }
};

asyncfileOps();