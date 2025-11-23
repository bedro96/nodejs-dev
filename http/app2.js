const express = require('express');
const fs = require('fs');
const path = require('path');

// Use a reusable pino logger config so other modules/apps can require it.
// The config lives in '../pinologconfig.js' and creates a logger that writes
// to stdout and to a daily-rotated file under ../logs/app.log.
// Install dependencies if you haven't already:
// npm install pino rotating-file-stream
const createLogger = require('../pinologconfig');
// Create a logger instance for this module. You can pass options if needed.
const logger = createLogger();

const app = express();
const PORT = process.env.PORT || 8000;


app.use((req, res, next) => {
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
    logger.info({ currentTime: currentTime, clientIp: clientIp, method: req.method, url: req.url }, 'Incoming request');
    next();
});

app.get('/', (req, res) => {
    res.send('Hello, World!');
});

// Favicon handler with dynamic PNG to ICO conversion
app.use((req, res, next) => {
    if (req.method === 'GET' && (req.url === '/favicon.ico' || req.url === '/favicon.png')) {
        const pngPath = path.join(__dirname, '..', 'views', 'layouts', 'se.png');
        if (req.url === '/favicon.ico') {
            // Try to require png-to-ico dynamically; if not installed, fall back to PNG
            let pngBuffer;
            try {
                pngBuffer = fs.readFileSync(pngPath);
            } catch (e) {
                logger.warn({ err: e, pngPath }, 'Favicon source PNG not found');
                res.status(404).send('favicon not found');
                return;
            }

            let icoBuffer;
            try {
                const pngToIco = require('png-to-ico');
                icoBuffer = pngToIco.sync(pngBuffer);
            } catch (e) {
                logger.warn({ err: e }, 'png-to-ico not available, serving PNG as fallback');
                res.setHeader('Content-Type', 'image/png');
                res.send(pngBuffer);
                return;
            }

            res.setHeader('Content-Type', 'image/x-icon');
            res.send(icoBuffer);
        } else {
            // Serve PNG directly
            fs.readFile(pngPath, (err, data) => {
                if (err) {
                    logger.warn({ err, pngPath }, 'Favicon source PNG not found');
                    res.status(404).send('favicon not found');
                    return;
                }
                res.setHeader('Content-Type', 'image/png');
                res.send(data);
            });
        }
    } else {
        res.status(404).send('Content not found');
        next();
    }
});

app.listen(PORT, () => {
    logger.info(`Server is running on http://localhost:${PORT}`);
}); 