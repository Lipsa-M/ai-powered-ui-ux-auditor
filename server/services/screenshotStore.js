const crypto = require('crypto');
const fs = require('fs').promises;
const path = require('path');

const SCREENSHOTS_DIR = path.join(__dirname, '..', 'screenshots');
const MAX_SCREENSHOTS = 50;

/** Saves a screenshot, deletes the oldest ones over the limit, and returns the file name. */
async function saveScreenshot(image) {
  await fs.mkdir(SCREENSHOTS_DIR, { recursive: true });
  const fileName = `site_${Date.now()}_${crypto.randomUUID()}.jpg`;
  await fs.writeFile(path.join(SCREENSHOTS_DIR, fileName), image);

  // Names start with a timestamp, so sorting them puts the newest first
  const saved = (await fs.readdir(SCREENSHOTS_DIR)).filter((name) => name.startsWith('site_')).sort().reverse();
  await Promise.all(saved.slice(MAX_SCREENSHOTS).map((name) => fs.rm(path.join(SCREENSHOTS_DIR, name), { force: true })));

  return fileName;
}

module.exports = { SCREENSHOTS_DIR, saveScreenshot };
