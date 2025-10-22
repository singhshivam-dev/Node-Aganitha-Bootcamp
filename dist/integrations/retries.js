"use strict";
// Drill Set 2 — Retries & Backoff¶
// Wrap fetchJson to retry on 502/503/504.
// Add exponential backoff with jitter.
// Do not retry on 400-level errors (except 429).
// Respect Retry-After header when present.
// Log retry attempts with count and delay.
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchJsonWithRetry = fetchJsonWithRetry;
// fetchJsonWithRetry.ts
const httpClient_1 = require("./httpClient");
async function fetchJsonWithRetry(url, options = {}) {
    const retries = options.retries ?? 5;
    const minDelay = options.minDelay ?? 500; // 0.5s
    const maxDelay = options.maxDelay ?? 5000; // 5s
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            return await (0, httpClient_1.fetchJson)(url);
        }
        catch (err) {
            // Only retry for 502/503/504 or 429 (Too Many Requests)
            const status = err.status;
            const shouldRetry = status === 502 || status === 503 || status === 504 || status === 429;
            if (!shouldRetry || attempt === retries) {
                throw err; // give up
            }
            // Calculate delay with exponential backoff + jitter
            let delay = Math.min(maxDelay, minDelay * 2 ** (attempt - 1));
            delay = delay / 2 + Math.random() * (delay / 2); // jitter: 50%-100%
            // Respect Retry-After header if present
            if (status === 429 && err.retryAfter) {
                const retryAfterMs = parseFloat(err.retryAfter) * 1000;
                if (!isNaN(retryAfterMs))
                    delay = Math.max(delay, retryAfterMs);
            }
            console.log(`[Retry] Attempt ${attempt} for ${url}, retrying in ${Math.round(delay)}ms...`);
            await new Promise((resolve) => setTimeout(resolve, delay));
        }
    }
}
//# sourceMappingURL=retries.js.map