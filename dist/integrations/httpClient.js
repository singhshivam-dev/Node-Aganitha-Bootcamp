"use strict";
// Drill Set 1 — Basic HTTP Client¶
// Handle non-200 responses with a consistent error object.
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchJson = fetchJson;
const node_fetch_1 = __importDefault(require("node-fetch"));
// Write a helper fetchJson(url) that wraps Node’s fetch.
// Add a global timeout (e.g., 5s) and throw if exceeded.
async function fetchJson(url, timeout = 5000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
        const response = await (0, node_fetch_1.default)(url, { signal: controller.signal });
        // Log URL + status code for every request.
        console.log(`[fetchJson] URL: ${url}, Status: ${response.status}`);
        if (!response.ok) {
            const error = new Error(`HTTP Error: ${response.status}`);
            error.status = response.status;
            error.url = url;
            throw error;
        }
        // Parse JSON responses safely, catch parse errors.
        try {
            return await response.json();
        }
        catch (jsonErr) {
            const error = new Error('Failed to parse JSON');
            error.url = url;
            throw error;
        }
        // Handle non-200 responses with a consistent error object.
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
//# sourceMappingURL=httpClient.js.map