import { fetchJsonWithRetry } from './retries';

async function testRetries() {
  try {
    const data = await fetchJsonWithRetry('https://httpstat.us/503'); // simulate 503
    console.log('Data received:', data);
  } catch (err: any) {
    console.error('Final error after retries:', err.message);
  }
}

testRetries();
