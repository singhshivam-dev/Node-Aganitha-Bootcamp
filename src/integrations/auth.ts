// drill3-auth.ts
import fetch, { Response } from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

// ---------------- CONFIG ----------------
const API_KEY = process.env.API_KEY || '';
const OAUTH_CLIENT_ID = process.env.OAUTH_CLIENT_ID || '';
const OAUTH_CLIENT_SECRET = process.env.OAUTH_CLIENT_SECRET || '';

// ---------------- TYPES ----------------
interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

// ---------------- MOCKED TOKEN CACHE ----------------
let cachedToken: { token: string; expiry: number } | null = null;

// ---------------- FETCH JSON ----------------
async function fetchJson(url: string, options: any = {}, timeout = 5000): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const res: Response = await fetch(url, { signal: controller.signal, ...options });
    console.log(`[fetchJson] URL: ${url}, Status: ${res.status}`);

    if (!res.ok) {
      const error = new Error(`HTTP Error: ${res.status}`);
      throw error;
    }

    return await res.json();
  } catch (err: any) {
    if (err.name === 'AbortError') throw new Error('Request timed out');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// ---------------- MOCKED OAUTH2 CLIENT CREDENTIALS FLOW ----------------
async function getToken(): Promise<string> {
  const now = Date.now();
  if (cachedToken && cachedToken.expiry - now > 30000) {
    return cachedToken.token;
  }

  console.log('[getToken] Requesting new mocked token...');

  // Simulate network request with delay
  await new Promise((resolve) => setTimeout(resolve, 200));

  // Mocked token response
  const data: TokenResponse = {
    access_token: 'mocked_access_token_123',
    token_type: 'Bearer',
    expires_in: 3600, // 1 hour
  };

  cachedToken = { token: data.access_token, expiry: now + data.expires_in * 1000 };
  return cachedToken.token;
}

// ---------------- HELPER TO ADD AUTH ----------------
function withAuth(client: typeof fetchJson, token: string) {
  return async (url: string, options: any = {}) => {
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

  } catch (err: any) {
    console.error('Error:', err.message);
  }
}

main();
