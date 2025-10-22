"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// fullClient.ts
const node_fetch_1 = __importDefault(require("node-fetch"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// ---------------- CONFIG ----------------
const API_KEY = process.env.API_KEY || '';
const OAUTH_CLIENT_ID = process.env.OAUTH_CLIENT_ID || '';
const OAUTH_CLIENT_SECRET = process.env.OAUTH_CLIENT_SECRET || '';
const OAUTH_TOKEN_URL = process.env.OAUTH_TOKEN_URL || 'https://httpbin.org/post'; // mocked token endpoint
// ---------------- FETCH JSON ----------------
async function fetchJson(url, timeout = 5000, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
        const response = await (0, node_fetch_1.default)(url, { signal: controller.signal, ...options });
        console.log(`[fetchJson] URL: ${url}, Status: ${response.status}`);
        if (!response.ok) {
            const error = new Error(`HTTP Error: ${response.status}`);
            error.status = response.status;
            error.url = url;
            if (response.headers.has('retry-after'))
                error.retryAfter = response.headers.get('retry-after') || undefined;
            throw error;
        }
        try {
            return await response.json();
        }
        catch {
            const error = new Error('Failed to parse JSON');
            error.url = url;
            throw error;
        }
    }
    catch (err) {
        if (err.name === 'AbortError') {
            const error = new Error('Request timed out');
            error.url = url;
            throw error;
        }
        throw err;
    }
    finally {
        clearTimeout(timer);
    }
}
// ---------------- RETRIES ----------------
async function fetchJsonWithRetry(url, retries = 5, minDelay = 500, maxDelay = 5000, options = {}) {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            return await fetchJson(url, 5000, options);
        }
        catch (err) {
            const status = err.status;
            const code = err.code;
            const shouldRetry = status === 502 ||
                status === 503 ||
                status === 504 ||
                status === 429 ||
                code === 'ECONNRESET' ||
                code === 'ETIMEDOUT';
            if (!shouldRetry || attempt === retries)
                throw err;
            let delay = Math.min(maxDelay, minDelay * 2 ** (attempt - 1));
            delay = delay / 2 + Math.random() * (delay / 2);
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
// ---------------- AUTH ----------------
let cachedToken = null;
async function getToken() {
    const now = Date.now();
    if (cachedToken && cachedToken.expiry - now > 30000)
        return cachedToken.token;
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', OAUTH_CLIENT_ID);
    params.append('client_secret', OAUTH_CLIENT_SECRET);
    const res = await (0, node_fetch_1.default)(OAUTH_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
    });
    if (!res.ok)
        throw new Error(`Token request failed: ${res.status}`);
    const data = (await res.json());
    cachedToken = { token: data.access_token, expiry: now + data.expires_in * 1000 };
    return cachedToken.token;
}
function withAuth(token) {
    return (url, options = {}) => {
        options.headers = {
            ...options.headers,
            Authorization: `Bearer ${token}`,
        };
        return fetchJsonWithRetry(url, 5, 500, 5000, options);
    };
}
// ---------------- TEST ----------------
async function main() {
    try {
        // 1. API key example
        const apiKeyData = await fetchJsonWithRetry('https://jsonplaceholder.typicode.com/todos/1', 5, 500, 5000, {
            headers: { 'x-api-key': API_KEY },
        });
        console.log('API Key Data:', apiKeyData);
        // 2. OAuth2 example
        const token = await getToken();
        const authFetch = withAuth(token);
        const authData = await authFetch('https://httpbin.org/bearer');
        console.log('OAuth2 Data:', authData);
    }
    catch (err) {
        console.error('Error:', err.message);
    }
}
main();
//# sourceMappingURL=drill1-3.js.map