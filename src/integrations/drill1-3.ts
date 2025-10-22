// fullClient.ts
import fetch, { Response } from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

// ---------------- CONFIG ----------------
const API_KEY = process.env.API_KEY || '';
const OAUTH_CLIENT_ID = process.env.OAUTH_CLIENT_ID || '';
const OAUTH_CLIENT_SECRET = process.env.OAUTH_CLIENT_SECRET || '';
const OAUTH_TOKEN_URL = process.env.OAUTH_TOKEN_URL || 'https://httpbin.org/post'; // mocked token endpoint

// ---------------- TYPES ----------------
interface FetchError extends Error {
  status?: number;
  url?: string;
  code?: string;
  retryAfter?: string;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

// ---------------- FETCH JSON ----------------
async function fetchJson(url: string, timeout = 5000, options: any = {}): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response: Response = await fetch(url, { signal: controller.signal, ...options });
    console.log(`[fetchJson] URL: ${url}, Status: ${response.status}`);

    if (!response.ok) {
      const error: FetchError = new Error(`HTTP Error: ${response.status}`);
      error.status = response.status;
      error.url = url;
      if (response.headers.has('retry-after')) error.retryAfter = response.headers.get('retry-after') || undefined;
      throw error;
    }

    try {
      return await response.json();
    } catch {
      const error: FetchError = new Error('Failed to parse JSON');
      error.url = url;
      throw error;
    }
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

// ---------------- RETRIES ----------------
async function fetchJsonWithRetry(
  url: string,
  retries = 5,
  minDelay = 500,
  maxDelay = 5000,
  options: any = {}
): Promise<any> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fetchJson(url, 5000, options);
    } catch (err: any) {
      const status = err.status;
      const code = err.code;
      const shouldRetry =
        status === 502 ||
        status === 503 ||
        status === 504 ||
        status === 429 ||
        code === 'ECONNRESET' ||
        code === 'ETIMEDOUT';

      if (!shouldRetry || attempt === retries) throw err;

      let delay = Math.min(maxDelay, minDelay * 2 ** (attempt - 1));
      delay = delay / 2 + Math.random() * (delay / 2);

      if (status === 429 && err.retryAfter) {
        const retryAfterMs = parseFloat(err.retryAfter) * 1000;
        if (!isNaN(retryAfterMs)) delay = Math.max(delay, retryAfterMs);
      }

      console.log(`[Retry] Attempt ${attempt} for ${url}, retrying in ${Math.round(delay)}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

// ---------------- AUTH ----------------
let cachedToken: { token: string; expiry: number } | null = null;

async function getToken(): Promise<string> {
  const now = Date.now();
  if (cachedToken && cachedToken.expiry - now > 30000) return cachedToken.token;

  const params = new URLSearchParams();
  params.append('grant_type', 'client_credentials');
  params.append('client_id', OAUTH_CLIENT_ID);
  params.append('client_secret', OAUTH_CLIENT_SECRET);

  const res = await fetch(OAUTH_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) throw new Error(`Token request failed: ${res.status}`);
  const data = (await res.json()) as TokenResponse;

  cachedToken = { token: data.access_token, expiry: now + data.expires_in * 1000 };
  return cachedToken.token;
}

function withAuth(token: string) {
  return (url: string, options: any = {}) => {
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
  } catch (err: any) {
    console.error('Error:', err.message);
  }
}

main();
