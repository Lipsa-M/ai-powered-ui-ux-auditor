// Empty in development, where Vite forwards /api to the local server (see vite.config.js)
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const ANALYSIS_TIMEOUT_MS = 180000;

/** Resolves to true when the API is up. On free hosting this also wakes the server. */
export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    return (await response.json()).status === 'ok';
  } catch {
    return false;
  }
}

/** Runs an audit. Throws an Error with a message for the visitor, or an AbortError if `signal` is aborted. */
export async function analyzeWebsite(url, signal) {
  const timeout = AbortSignal.timeout(ANALYSIS_TIMEOUT_MS);
  let response;
  let data = null;

  try {
    response = await fetch(`${API_BASE_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
      signal: AbortSignal.any([signal, timeout]),
    });
    data = await response.json();
  } catch (error) {
    if (signal.aborted) throw error;
    if (timeout.aborted) throw new Error('The audit took longer than 3 minutes, so it was stopped. Try again.', { cause: error });
    if (!response) throw new Error('The server can’t be reached. Check your connection, then try again.', { cause: error });
    // Otherwise the server answered with something that isn't JSON, handled below
  }

  if (!data?.success) {
    throw new Error(data?.error || 'The server had a problem with this audit. Try again in a minute.');
  }
  return data;
}
