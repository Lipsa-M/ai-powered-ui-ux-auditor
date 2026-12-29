const { AuditError } = require('./auditError');

/**
 * Turns user input such as "example.com" into a full http(s) URL.
 * Whether the address is safe to visit is checked separately in networkGuard.js.
 * @param {unknown} input
 * @returns {string}
 */
function normalizeUrl(input) {
  if (typeof input !== 'string' || !input.trim()) {
    throw new AuditError('Enter a website address first.', 400);
  }

  const trimmed = input.trim();
  const hasScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed);

  let url;
  try {
    url = new URL(hasScheme ? trimmed : `https://${trimmed}`);
  } catch {
    throw new AuditError('That address doesn’t look right. Try something like example.com.', 400);
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new AuditError('Only http and https addresses can be audited.', 400);
  }

  const isLocal = url.hostname === 'localhost' || url.hostname.startsWith('[');
  if (!isLocal && !url.hostname.includes('.')) {
    throw new AuditError('That address doesn’t look right. Try something like example.com.', 400);
  }

  // Never forward credentials typed into the address
  url.username = '';
  url.password = '';
  return url.toString();
}

module.exports = { normalizeUrl };
