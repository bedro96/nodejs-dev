// Use promises API for simple file I/O
const { readFile, writeFile } = require('fs').promises;
const fs = require('fs');
const path = require('path');
const http = require('http');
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

const server = http.createServer((req, res) => {
    // Helper to extract client IP robustly (X-Forwarded-For aware and IPv4-mapped IPv6 normalization)
    function getClientIp(req) {
        // Check X-Forwarded-For header first (may contain a list)
        const xff = req.headers && (req.headers['x-forwarded-for'] || req.headers['X-Forwarded-For']);
        if (xff) {
            const ips = String(xff).split(',').map(s => s.trim()).filter(Boolean);
            if (ips.length) return normalizeIp(ips[0]);
        }
        // Fallback to socket remoteAddress
        const sock = req.socket || req.connection || {};
        if (sock.remoteAddress) return normalizeIp(sock.remoteAddress);
        return 'unknown';
    }
    function normalizeIp(ip) {
        if (!ip) return ip;
        // IPv4-mapped IPv6 (e.g. ::ffff:192.0.2.1)
        if (ip.startsWith('::ffff:')) return ip.split(':').slice(-1)[0];
        // Remove surrounding brackets for IPv6 with port (rare in remoteAddress)
        return ip.replace(/^\[(.*)\]$/, '$1');
    }
    // Log the incoming request with client IP
    const clientIp = getClientIp(req);
    var currentTime = new Date().toISOString();
    logger.info({ currentTime, clientIp, method: req.method, url: req.url }, 'Incoming request');

    // Serve favicon routes before other processing
    try {
        // Assume source PNG is at project root `views/layouts/se.png` or adjust as needed
        const pngPath = path.join(__dirname, '..', 'views', 'layouts', 'se.png');
        if (req.method === 'GET' && (req.url === '/favicon.ico' || req.url === '/favicon.png')) {
            // If client asks for favicon.ico try to convert PNG to ICO on the fly
            if (req.url === '/favicon.ico') {
                // Try to require png-to-ico dynamically; if not installed, fall back to PNG
                let pngBuffer;
                try {
                    pngBuffer = fs.readFileSync(pngPath);
                } catch (e) {
                    logger.warn({ err: e, pngPath }, 'Favicon source PNG not found');
                    res.writeHead(404, { 'Content-Type': 'text/plain' });
                    res.end('favicon not found');
                    return;
                }

                try {
                    // Prefer converting to ICO if png-to-ico is available
                    const pngToIco = require('png-to-ico');
                    pngToIco(pngBuffer)
                        .then(icoBuffer => {
                            res.writeHead(200, { 'Content-Type': 'image/x-icon', 'Content-Length': icoBuffer.length });
                            res.end(icoBuffer);
                        })
                        .catch(err => {
                            logger.error({ err }, 'Error converting PNG to ICO, falling back to PNG');
                            // Fall back to PNG
                            res.writeHead(200, { 'Content-Type': 'image/png', 'Content-Length': pngBuffer.length });
                            res.end(pngBuffer);
                        });
                    return;
                } catch (errRequire) {
                    // png-to-ico not installed; serve PNG and log guidance
                    logger.info('png-to-ico not installed; serving PNG as favicon. To provide an actual .ico, run: npm install --save png-to-ico');
                    res.writeHead(200, { 'Content-Type': 'image/png' });
                    res.end(pngBuffer);
                    return;
                }
            }

            // If requesting /favicon.png just serve the PNG directly
            if (req.url === '/favicon.png') {
                const pngFile = path.join(__dirname, '..', 'views', 'layouts', 'se.png');
                fs.readFile(pngFile, (err, data) => {
                    if (err) {
                        logger.warn({ err, pngFile }, 'Favicon PNG not found');
                        res.writeHead(404, { 'Content-Type': 'text/plain' });
                        res.end('favicon not found');
                        return;
                    }
                    res.writeHead(200, { 'Content-Type': 'image/png', 'Content-Length': data.length });
                    res.end(data);
                });
                return;
            }
        }
    } catch (e) {
        logger.error({ err: e }, 'Unhandled error in favicon handler');
    }

    if (req.method === 'GET') {
        // Async file operations with structured logging
        const asyncfileOps = async () => {
            const remoteAddressLogfile = path.join(currentFolder, 'remoteAddresslogging.txt');
            try {
                // Log that we're about to read. Use structured fields for easier parsing by log collectors.
                logger.info({ file: remoteAddressLogfile, ip: clientIp }, 'Logging remote address');
                // Write current time and remote address into remoteAddresslogging.txt
                const remoteAddressWithTime = `Time: ${currentTime}, IP: ${clientIp}\n`;
                await writeFile(remoteAddressLogfile, remoteAddressWithTime, 'utf8');
                logger.info({ file: remoteAddressLogfile }, 'Wrote remote address to remoteAddresslogging.txt');
            } catch (err) {
                // Use structured error logging
                logger.error({ err, remoteAddressLogfile: remoteAddressLogfile }, 'Error during file operations');
            }
        };
        asyncfileOps();
    }
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Hello, World!\n');
}).listen(8000, () => {
    logger.info('Server is listening on port 8000');
});