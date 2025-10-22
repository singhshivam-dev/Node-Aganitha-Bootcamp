// Drill Set 1 — Basic HTTP Client¶
// Handle non-200 responses with a consistent error object.

import fetch, { Response } from 'node-fetch';
// pnpm add node-fetch
// pnpm add -D @types/node-fetch typescript ts-node


export interface FetchError extends Error {
  status?: number;
  url?: string;
}

// Write a helper fetchJson(url) that wraps Node’s fetch.
// Add a global timeout (e.g., 5s) and throw if exceeded.
export async function fetchJson(url: string, timeout = 5000): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response: Response = await fetch(url, { signal: controller.signal });
// Log URL + status code for every request.

    console.log(`[fetchJson] URL: ${url}, Status: ${response.status}`);

    if (!response.ok) {
      const error: FetchError = new Error(`HTTP Error: ${response.status}`);
      error.status = response.status;
      error.url = url;
      throw error;
    }

// Parse JSON responses safely, catch parse errors.
    try {
      return await response.json();
    } catch (jsonErr) {
      const error: FetchError = new Error('Failed to parse JSON');
      error.url = url;
      throw error;
    }
    
// Handle non-200 responses with a consistent error object.
  } catch (err: any) {
    if (err.name === 'AbortError') {
      const error: FetchError = new Error('Request timed out');
      error.url = url;
      throw error;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
