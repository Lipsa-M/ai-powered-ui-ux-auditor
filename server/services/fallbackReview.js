const count = (number, word) => `${number} ${word}${number === 1 ? '' : 's'}`;

/**
 * Rule-based review built only from the page data. Used when Gemini has no key, fails or times out.
 */
function createFallbackReview(dom) {
  const issues = [];
  const strengths = [];
  const suggestions = [];

  let uiScore = 8;
  let uxScore = 8;
  let a11yScore = 9;
  let seoScore = 9;
  let perfScore = 10;

  // 1. Accessibility Checks
  if (dom.images.missingAlt > 0) {
    a11yScore -= Math.min(4, Math.ceil(dom.images.missingAlt * 0.8));
    issues.push({
      id: 'a11y-missing-alt',
      severity: dom.images.missingAlt > 3 ? 'high' : 'medium',
      category: 'Accessibility',
      title: `${dom.images.missingAlt} Image(s) Missing Alt Text`,
      description: `Found ${dom.images.missingAlt} image(s) out of ${dom.images.total} missing descriptive alt attributes, making them unreadable for screen readers.`,
      target: 'img'
    });
    suggestions.push(`Add descriptive 'alt' tags to all ${dom.images.missingAlt} unlabeled images.`);
  } else if (dom.images.total > 0) {
    strengths.push(`All ${dom.images.total} images include accessible alt attributes.`);
  }

  if (dom.inputs.missingLabel > 0) {
    a11yScore -= Math.min(3, dom.inputs.missingLabel);
    issues.push({
      id: 'a11y-missing-label',
      severity: 'high',
      category: 'Accessibility',
      title: `${dom.inputs.missingLabel} Form Input(s) Missing Labels`,
      description: `${dom.inputs.missingLabel} input element(s) lack associated <label> tags or aria-label attributes.`,
      target: 'input'
    });
    suggestions.push(`Associate explicit <label for="..."> tags with all form inputs.`);
  }

  if (dom.buttons.withoutText > 0) {
    a11yScore -= 2;
    issues.push({
      id: 'a11y-empty-buttons',
      severity: 'medium',
      category: 'Accessibility',
      title: `${dom.buttons.withoutText} Icon/Empty Button(s) Without ARIA Label`,
      description: `Found ${dom.buttons.withoutText} button element(s) with no text content or aria-label attribute.`,
      target: 'button'
    });
    suggestions.push(`Provide aria-label="Action Name" on icon-only buttons.`);
  }

  // 2. SEO Checks
  if (!dom.meta.description) {
    seoScore -= 3;
    issues.push({
      id: 'seo-missing-description',
      severity: 'high',
      category: 'SEO',
      title: 'Missing Meta Description',
      description: 'The webpage has no meta description tag, reducing search engine click-through visibility.',
      target: 'meta'
    });
    suggestions.push('Add a concise <meta name="description" content="..."> tag (150-160 characters).');
  } else {
    strengths.push('Meta description tag is properly specified.');
  }

  if (dom.headings.h1Count === 0) {
    seoScore -= 3;
    issues.push({
      id: 'seo-missing-h1',
      severity: 'high',
      category: 'SEO & Hierarchy',
      title: 'Missing Primary H1 Heading',
      description: 'No <h1> tag was detected on the page. Each page should contain exactly one H1 heading.',
      target: 'h1'
    });
    suggestions.push('Include a prominent <h1> heading describing the main topic of the page.');
  } else if (dom.headings.h1Count > 1) {
    seoScore -= 1;
    issues.push({
      id: 'seo-multiple-h1',
      severity: 'medium',
      category: 'SEO & Hierarchy',
      title: `Multiple H1 Headings Detected (${dom.headings.h1Count})`,
      description: `Found ${dom.headings.h1Count} separate <h1> tags. Using multiple H1s can dilute document hierarchy.`,
      target: 'h1'
    });
    suggestions.push('Consolidate page structure into 1 primary <h1> and use <h2>/<h3> for sub-sections.');
  } else {
    strengths.push(`Page features a single, focused H1 heading: "${dom.headings.h1List[0] || 'Heading'}"`);
  }

  if (!dom.meta.viewport) {
    seoScore -= 2;
    uiScore -= 2;
    issues.push({
      id: 'seo-missing-viewport',
      severity: 'high',
      category: 'Mobile Responsiveness',
      title: 'Missing Meta Viewport Tag',
      description: 'The viewport tag is missing, which breaks responsive scaling on mobile devices.',
      target: 'meta'
    });
  }

  // 3. UI & Structure Checks
  if (dom.structure.hasHeader && dom.structure.hasMain && dom.structure.footerCount > 0) {
    strengths.push('Clean HTML5 semantic document structure (<header>, <main>, <footer>).');
  } else {
    uiScore -= 1;
    issues.push({
      id: 'ui-structure-incomplete',
      severity: 'low',
      category: 'Semantic Layout',
      title: 'Incomplete HTML5 Semantic Tags',
      description: `Missing standard landmark tags (${!dom.structure.hasHeader ? '<header> ' : ''}${!dom.structure.hasMain ? '<main> ' : ''}${dom.structure.footerCount === 0 ? '<footer>' : ''}).`,
      target: 'structure'
    });
    suggestions.push('Wrap major page sections in <header>, <main>, and <footer> tags.');
  }

  // 4. UX Checks
  if (dom.links.empty > 0) {
    uxScore -= 2;
    issues.push({
      id: 'ux-empty-links',
      severity: 'medium',
      category: 'User Experience',
      title: `${dom.links.empty} Unlabeled / Empty Link(s)`,
      description: `Found ${dom.links.empty} link(s) with no text, label or image description, so screen readers can't announce them.`,
      target: 'a'
    });
  }

  if (dom.inputs.missingPlaceholder > 0) {
    uxScore -= 1;
    suggestions.push(`Provide clear placeholder hints for ${dom.inputs.missingPlaceholder} text input fields.`);
  }

  // 5. Performance Checks
  const { weightKb, requests } = dom.performance;
  const weight = weightKb < 1024 ? `${weightKb} KB` : `${(weightKb / 1024).toFixed(1)} MB`;
  if (weightKb > 2048) {
    perfScore -= weightKb > 5120 ? 4 : 2;
    issues.push({
      id: 'perf-heavy-page',
      severity: weightKb > 5120 ? 'high' : 'medium',
      category: 'Performance',
      title: `Heavy Page (${weight})`,
      description: `The page downloads ${weight}, which is slow on mobile connections.`,
      target: 'page'
    });
    suggestions.push('Compress images and remove unused scripts to bring the page under 2 MB.');
  }
  if (requests > 100) perfScore -= requests > 200 ? 3 : 1;

  // Normalize scores between 1 and 10
  const clamp = (val) => Math.max(1, Math.min(10, Math.round(val)));
  
  uiScore = clamp(uiScore);
  uxScore = clamp(uxScore);
  a11yScore = clamp(a11yScore);
  seoScore = clamp(seoScore);
  perfScore = clamp(perfScore);
  const overall = clamp((uiScore + uxScore + a11yScore + seoScore + perfScore) / 5);

  return {
    source: 'rules',
    score: overall,
    scores: {
      overall,
      ui: uiScore,
      ux: uxScore,
      accessibility: a11yScore,
      seo: seoScore,
      performance: perfScore
    },
    summary: `Automatic checks found ${issues.length} ${issues.length === 1 ? 'thing' : 'things'} to improve. They cover how the page is built, not how it looks.`,
    ui: `The page has ${count(dom.headings.total, 'heading')} and ${count(dom.structure.navCount, 'navigation area')}.`,
    ux: `Visitors can follow ${count(dom.links.internal, 'internal link')} and ${count(dom.links.external, 'external link')}, and fill in ${count(dom.inputs.total, 'form field')}.`,
    accessibility: `${count(dom.images.missingAlt, 'image')} without alt text and ${count(dom.inputs.missingLabel, 'form field')} without a label.`,
    seo: `The page has ${dom.meta.description ? 'a' : 'no'} meta description and ${count(dom.headings.h1Count, 'main heading')} (H1).`,
    performance: `The page downloads ${weight} in ${count(requests, 'request')}.`,
    strengths,
    issues,
    suggestions
  };
}

module.exports = { createFallbackReview };
