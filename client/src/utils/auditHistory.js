const STORAGE_KEY = 'audit-history';
const MAX_AUDITS = 12;

export function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveHistory(history) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Storage is full or blocked. The app still works, the history just isn't kept.
  }
  return history;
}

// Newest audit first
export function addAudit(history, result) {
  const audit = { id: result.timestamp, result };
  return saveHistory([audit, ...history].slice(0, MAX_AUDITS));
}

export function removeAudit(history, id) {
  return saveHistory(history.filter((audit) => audit.id !== id));
}

export function clearHistory() {
  return saveHistory([]);
}

export function getOverallScore(result) {
  return result?.review?.scores?.overall ?? result?.review?.score ?? null;
}

// Score change since the previous audit of the same URL, or null if there isn't one
export function getScoreChange(history, index) {
  const { result } = history[index];
  const previous = history.slice(index + 1).find((audit) => audit.result.url === result.url);
  const current = getOverallScore(result);
  const before = getOverallScore(previous?.result);
  return current === null || before === null ? null : current - before;
}

export function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url || 'website';
  }
}

export function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString([], {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}