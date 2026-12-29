/**
 * Extracts comprehensive DOM elements and accessibility metrics from a Playwright Page instance.
 * @param {import('playwright').Page} page 
 * @returns {Promise<Object>} Extracted DOM metrics
 */
async function extractDomData(page) {
  const domData = await page.evaluate(() => {
    const clean = (text, max = 200) => (text || '').replace(/\s+/g, ' ').trim().slice(0, max);

    // The name a screen reader would announce for a button or link
    const getName = (el) => [
      el.getAttribute('aria-label'),
      document.getElementById(el.getAttribute('aria-labelledby'))?.textContent,
      el.textContent,
      el.querySelector('img[alt]')?.alt,
      el.querySelector('[aria-label]')?.getAttribute('aria-label'),
      el.querySelector('[title]')?.title,
      el.tagName === 'INPUT' ? el.value || (el.type === 'submit' ? 'Submit' : '') : '',
      el.title
    ].map((text) => clean(text, 80)).find(Boolean) || '';

    const isHidden = (el) => !!el.closest('[aria-hidden="true"]');

    // 1. Meta Tags & Title
    const title = document.title || '';
    const lang = document.documentElement.lang || 'Not specified';
    
    const metaElements = Array.from(document.querySelectorAll('meta'));
    const meta = {
      description: '',
      viewport: '',
      keywords: '',
      ogTitle: '',
      ogImage: '',
      twitterCard: '',
      totalMetaTags: metaElements.length
    };

    metaElements.forEach(el => {
      const name = (el.getAttribute('name') || el.getAttribute('property') || '').toLowerCase();
      const content = el.getAttribute('content') || '';

      if (name === 'description') meta.description = content;
      if (name === 'viewport') meta.viewport = content;
      if (name === 'keywords') meta.keywords = content;
      if (name === 'og:title') meta.ogTitle = content;
      if (name === 'og:image') meta.ogImage = content;
      if (name === 'twitter:card') meta.twitterCard = content;
    });

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    const canonical = canonicalEl ? canonicalEl.getAttribute('href') : '';

    // 2. Headings
    const headingTexts = (tag) => Array.from(document.querySelectorAll(tag), (h) => clean(h.textContent)).filter(Boolean);
    const [h1s, h2s, h3s, h4s, h5s, h6s] = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map(headingTexts);
    const totalHeadings = h1s.length + h2s.length + h3s.length + h4s.length + h5s.length + h6s.length;

    // 3. Buttons
    const buttonEls = Array.from(document.querySelectorAll('button, input[type="button"], input[type="submit"], [role="button"]'));
    let buttonsWithoutText = 0;
    let disabledButtons = 0;
    const buttonTexts = [];

    buttonEls.forEach(btn => {
      const text = getName(btn);
      if (text) {
        if (buttonTexts.length < 10) buttonTexts.push(text);
      } else if (!isHidden(btn)) {
        buttonsWithoutText++;
      }
      if (btn.disabled || btn.getAttribute('aria-disabled') === 'true') {
        disabledButtons++;
      }
    });

    // 4. Links
    const linkEls = Array.from(document.querySelectorAll('a[href]'));
    let internalLinks = 0;
    let externalLinks = 0;
    let emptyLinks = 0;
    const linkSamples = [];

    const origin = window.location.origin;
    linkEls.forEach(a => {
      const href = a.getAttribute('href') || '';
      const text = getName(a);

      if (!text && !isHidden(a)) {
        emptyLinks++;
      }

      if (href.startsWith('http://') || href.startsWith('https://')) {
        if (href.startsWith(origin)) {
          internalLinks++;
        } else {
          externalLinks++;
        }
      } else if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
        internalLinks++;
      }

      if (linkSamples.length < 8 && text && href) {
        linkSamples.push({ text: text.slice(0, 40), href: href.slice(0, 60) });
      }
    });

    // 5. Forms & Inputs
    const formEls = Array.from(document.querySelectorAll('form'));
    const inputEls = Array.from(document.querySelectorAll('input, select, textarea'));
    
    const inputTypes = {};
    let inputsWithoutLabel = 0;
    let inputsWithoutPlaceholder = 0;

    inputEls.forEach(inp => {
      const type = (inp.getAttribute('type') || inp.tagName.toLowerCase()).toLowerCase();
      inputTypes[type] = (inputTypes[type] || 0) + 1;

      // Check for label or aria-label
      const hasLabel = !!(
        inp.labels?.length ||
        inp.getAttribute('aria-label') ||
        inp.getAttribute('aria-labelledby') ||
        inp.title
      );
      if (!hasLabel && !['submit', 'button', 'reset', 'image', 'hidden'].includes(type)) {
        inputsWithoutLabel++;
      }

      if (!inp.getAttribute('placeholder') && ['text', 'email', 'search', 'password', 'tel'].includes(type)) {
        inputsWithoutPlaceholder++;
      }
    });

    // 6. Images
    const imgEls = Array.from(document.querySelectorAll('img'));
    let imagesWithoutAlt = 0;
    const imageSamples = [];

    imgEls.forEach(img => {
      const alt = img.getAttribute('alt');
      const src = img.getAttribute('src') || '';
      
      // alt="" is correct for decorative images, so only a missing attribute counts
      if (alt === null) {
        imagesWithoutAlt++;
      }

      if (imageSamples.length < 6) {
        imageSamples.push({
          alt: alt !== null ? alt : '[MISSING ALT]',
          src: src.length > 60 ? src.slice(0, 57) + '...' : src,
          hasAlt: alt !== null
        });
      }
    });

    // 7. Structural Layout Elements
    const hasHeader = document.querySelectorAll('header, [role="banner"]').length > 0;
    const navCount = document.querySelectorAll('nav, [role="navigation"]').length;
    const hasMain = document.querySelectorAll('main, [role="main"]').length > 0;
    const footerCount = document.querySelectorAll('footer, [role="contentinfo"]').length;
    const sectionCount = document.querySelectorAll('section, article').length;

    return {
      pageTitle: title,
      language: lang,
      meta,
      headings: {
        total: totalHeadings,
        h1Count: h1s.length,
        h2Count: h2s.length,
        h3Count: h3s.length,
        h1List: h1s.slice(0, 10),
        h2Sample: h2s.slice(0, 5)
      },
      buttons: {
        total: buttonEls.length,
        withoutText: buttonsWithoutText,
        disabledCount: disabledButtons,
        sampleTexts: buttonTexts
      },
      links: {
        total: linkEls.length,
        internal: internalLinks,
        external: externalLinks,
        empty: emptyLinks,
        samples: linkSamples
      },
      forms: {
        total: formEls.length
      },
      inputs: {
        total: inputEls.length,
        byType: inputTypes,
        missingLabel: inputsWithoutLabel,
        missingPlaceholder: inputsWithoutPlaceholder
      },
      images: {
        total: imgEls.length,
        missingAlt: imagesWithoutAlt,
        samples: imageSamples
      },
      structure: {
        hasHeader,
        navCount,
        hasMain,
        footerCount,
        sectionCount
      }
    };
  });

  return domData;
}

module.exports = { extractDomData };
