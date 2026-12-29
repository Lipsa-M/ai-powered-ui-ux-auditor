const { chromium } = require('playwright');
const { AuditError } = require('../utils/auditError');
const { startGuardedProxy } = require('../utils/networkGuard');
const { extractDomData } = require('./domExtractor');

const VIEWPORT = { width: 1280, height: 800 };
const NAVIGATION_TIMEOUT_MS = 60000;
// Endless pages are cut here to keep memory use and the image sent to Gemini reasonable
const MAX_SCREENSHOT_HEIGHT = 12000;

function describeNavigationError(error) {
  if (error.name === 'TimeoutError') return 'That website took too long to load. Try again in a moment.';
  if (/ERR_CERT|ERR_SSL/.test(error.message)) return 'That website has a security certificate problem, so it couldn’t be opened.';
  if (/Download is starting/.test(error.message)) return 'That address is a file, not a web page.';
  return 'That website couldn’t be opened. Check the address and try again.';
}

async function openPage(page, url) {
  let response;
  try {
    response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: NAVIGATION_TIMEOUT_MS });
  } catch (error) {
    console.warn(`[Page] Could not open ${url}: ${error.message.split('\n')[0]}`);
    throw new AuditError(describeNavigationError(error));
  }
  if (response && response.status() >= 400) {
    throw new AuditError(`That website answered with an error (${response.status()}), so there was nothing to audit. It may block automated visitors.`);
  }

  // Give late content and fonts a moment, without waiting forever on busy pages
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(800);
}

async function takeScreenshot(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  return page.screenshot({
    type: 'jpeg',
    quality: 80,
    fullPage: true,
    clip: { x: 0, y: 0, width: VIEWPORT.width, height: Math.min(Math.max(height, VIEWPORT.height), MAX_SCREENSHOT_HEIGHT) },
    timeout: 30000
  });
}

/**
 * Opens a page in a fresh browser and returns what the review needs.
 * @param {string} url
 * @returns {Promise<{ image: Buffer, domData: Object }>}
 */
async function visitPage(url) {
  const proxy = await startGuardedProxy();
  let browser;

  try {
    browser = await chromium.launch({
      // <-loopback> sends localhost through the proxy too, where it is refused
      proxy: { server: proxy.url, bypass: '<-loopback>' },
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-webrtc-ip-handling-policy=disable_non_proxied_udp']
    });
    const chromeVersion = browser.version().split('.')[0];
    const context = await browser.newContext({
      viewport: VIEWPORT,
      serviceWorkers: 'block',
      userAgent: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chromeVersion}.0.0.0 Safari/537.36`
    });

    const page = await context.newPage();
    let requests = 0;
    page.on('request', () => { requests++; });

    await openPage(page, url);

    // Load times are left out: they would mostly measure this server, not the website
    const performance = { weightKb: Math.round(proxy.getBytesReceived() / 1024), requests };

    const domData = await extractDomData(page);
    const image = await takeScreenshot(page);
    return { image, domData: { ...domData, performance } };
  } finally {
    await browser?.close().catch(() => {});
    proxy.close();
  }
}

module.exports = { visitPage };
