"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// drill3-auth.ts
const node_fetch_1 = __importDefault(require("node-fetch"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// ---------------- CONFIG ----------------
const API_KEY = process.env.API_KEY || '';
const OAUTH_CLIENT_ID = process.env.OAUTH_CLIENT_ID || '';
const OAUTH_CLIENT_SECRET = process.env.OAUTH_CLIENT_SECRET || '';
// ---------------- MOCKED TOKEN CACHE ----------------
let cachedToken = null;
// ---------------- FETCH JSON ----------------
async function fetchJson(url, options = {}, timeout = 5000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
        const res = await (0, node_fetch_1.default)(url, { signal: controller.signal, ...options });
        console.log(`[fetchJson] URL: ${url}, Status: ${res.status}`);
        if (!res.ok) {
            const error = new Error(`HTTP Error: ${res.status}`);
            throw error;
        }
        return await res.json();
    }
    catch (err) {
        if (err.name === 'AbortError')
            throw new Error('Request timed out');
        throw err;
    }
    finally {
        clearTimeout(timer);
    }
}
// ---------------- MOCKED OAUTH2 CLIENT CREDENTIALS FLOW ----------------
async function getToken() {
    const now = Date.now();
    if (cachedToken && cachedToken.expiry - now > 30000) {
        return cachedToken.token;
    }
    console.log('[getToken] Requesting new mocked token...');
    // Simulate network request with delay
    await new Promise((resolve) => setTimeout(resolve, 200));
    // Mocked token response
    const data = {
        access_token: 'mocked_access_token_123',
        token_type: 'Bearer',
        expires_in: 3600, // 1 hour
    };
    cachedToken = { token: data.access_token, expiry: now + data.expires_in * 1000 };
    return cachedToken.token;
}
// ---------------- HELPER TO ADD AUTH ----------------
function withAuth(client, token) {
    return async (url, options = {}) => {
        options.headers = {
            ...options.headers,
            Authorization: `Bearer ${token}`,
        };
        return client(url, options);
    };
}
// ---------------- USAGE EXAMPLE ----------------
async function main() {
    try {
        // 1️⃣ API Key Example
        const apiKeyData = await fetchJson('https://jsonplaceholder.typicode.com/todos/1', {
            headers: {
                'Authorization': `Api-Key ${API_KEY}`,
            },
        });
        console.log('API Key Data:', apiKeyData);
        // 2️⃣ OAuth2 Example
        const token = await getToken();
        const authFetch = withAuth(fetchJson, token);
        const authData = await authFetch('https://httpbin.org/bearer');
        console.log('OAuth2 Data:', authData);
    }
    catch (err) {
        console.error('Error:', err.message);
    }
}
main();
//# sourceMappingURL=auth.js.map