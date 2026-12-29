require('dotenv').config({ quiet: true });
const cors = require('cors');
const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { reviewPage } = require('./services/geminiService');
const { visitPage } = require('./services/pageVisitor');
const { SCREENSHOTS_DIR, saveScreenshot } = require('./services/screenshotStore');
const { AuditError } = require('./utils/auditError');
const { assertPublicUrl } = require('./utils/networkGuard');
const { normalizeUrl } = require('./utils/validateUrl');

const PORT = process.env.PORT || 5000;
// Each audit runs a whole browser, so only a few can run at once
const MAX_CONCURRENT_AUDITS = Number(process.env.MAX_CONCURRENT_AUDITS) || 2;
// Websites allowed to call this API, separated by commas. Empty allows any, for local development.
const ALLOWED_ORIGINS = (process.env.CLIENT_ORIGIN || '').split(',').map((origin) => origin.trim().replace(/\/$/, '')).filter(Boolean);

const app = express();
let runningAudits = 0;

app.disable('x-powered-by');
// Number of proxies in front of the server, needed to see each visitor's real address
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS) || 1);
app.use(cors(ALLOWED_ORIGINS.length > 0 ? { origin: ALLOWED_ORIGINS } : {}));
app.use(express.json({ limit: '10kb' }));
app.use('/screenshots', express.static(SCREENSHOTS_DIR, { maxAge: '1d', immutable: true }));

app.get('/', (req, res) => {
  res.send('UIReviewer API is running');
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const auditLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, error: 'You’ve run a lot of audits. Wait a few minutes, then try again.' }
});

app.post('/api/analyze', auditLimiter, async (req, res) => {
  const url = normalizeUrl(req.body?.url);
  await assertPublicUrl(url);

  if (runningAudits >= MAX_CONCURRENT_AUDITS) {
    throw new AuditError('Other audits are running right now. Try again in a minute.', 503);
  }

  runningAudits++;
  const startedAt = Date.now();
  try {
    const { image, domData } = await visitPage(url);
    const [fileName, review] = await Promise.all([saveScreenshot(image), reviewPage(domData, image)]);
    const baseUrl = process.env.PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`;

    console.log(`[Audit] ${url} done in ${((Date.now() - startedAt) / 1000).toFixed(1)}s (${review.source})`);
    res.json({
      success: true,
      url,
      screenshotUrl: `${baseUrl}/screenshots/${fileName}`,
      timestamp: new Date().toISOString(),
      domData,
      review
    });
  } finally {
    runningAudits--;
  }
});

app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Not found.' });
});

// Express recognises error handlers by their four arguments
app.use((error, req, res, _next) => {
  if (error instanceof AuditError) {
    return res.status(error.status).json({ success: false, error: error.message });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ success: false, error: 'The request could not be read.' });
  }
  console.error('[Error]', error);
  res.status(500).json({ success: false, error: 'Something went wrong during the audit. Try again.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`UIReviewer API running on http://localhost:${PORT}`);
  if (!process.env.GEMINI_API_KEY) console.warn('GEMINI_API_KEY is not set, so reviews will be rule-based.');
});
