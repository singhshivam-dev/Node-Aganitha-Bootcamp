// Drill Set 2 — Retries & Backoff¶
// Wrap fetchJson to retry on 502/503/504.
// Add exponential backoff with jitter.
// Do not retry on 400-level errors (except 429).
// Respect Retry-After header when present.
// Log retry attempts with count and delay.

// fetchJsonWithRetry.ts
import { fetchJson, FetchError } from './httpClient';

interface RetryOptions {
  retries?: number;       // Max retry attempts
  minDelay?: number;      // Minimum delay in ms for backoff
  maxDelay?: number;      // Maximum delay in ms for backoff
}

export async function fetchJsonWithRetry(
  url: string,
  options: RetryOptions = {}
): Promise<any> {
  const retries = options.retries ?? 5;
  const minDelay = options.minDelay ?? 500;   // 0.5s
  const maxDelay = options.maxDelay ?? 5000;  // 5s

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fetchJson(url);
    } catch (err: any) {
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
        if (!isNaN(retryAfterMs)) delay = Math.max(delay, retryAfterMs);
      }

      console.log(`[Retry] Attempt ${attempt} for ${url}, retrying in ${Math.round(delay)}ms...`);

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}
