import { useState } from 'react';
import { CheckIcon, CopyIcon } from '@phosphor-icons/react';
import { formatWeight } from '../utils/review';

function buildImprovementPrompt(result) {
  const url = result?.url || 'the target website';
  const review = result?.review || {};
  const dom = result?.domData || {};
  const scores = review?.scores || {};

  const issues = Array.isArray(review.issues) ? review.issues : [];
  const suggestions = Array.isArray(review.suggestions) ? review.suggestions : [];
  const strengths = Array.isArray(review.strengths) ? review.strengths : [];

  const issuesSection = issues.length > 0
    ? issues.map((issue, idx) => {
        if (typeof issue === 'string') return `${idx + 1}. ${issue}`;
        const title = issue.title || issue.category || `Issue ${idx + 1}`;
        const severity = issue.severity ? ` [${issue.severity.toUpperCase()}]` : '';
        const desc = issue.description || issue.detail || '';
        const fix = issue.fix || issue.recommendation ? `\n   - Fix: ${issue.fix || issue.recommendation}` : '';
        return `${idx + 1}. **${title}**${severity}: ${desc}${fix}`;
      }).join('\n')
    : '1. Audit and resolve any visual hierarchy, contrast, or responsive layout inconsistencies.';

  const suggestionsSection = suggestions.length > 0
    ? suggestions.map((s, idx) => `${idx + 1}. ${typeof s === 'string' ? s : s.description || s.title || JSON.stringify(s)}`).join('\n')
    : '1. Improve visual hierarchy, interactive feedback, and mobile responsiveness.';

  const strengthsSection = strengths.length > 0
    ? strengths.map((s) => `- ${typeof s === 'string' ? s : s.description || s.title || JSON.stringify(s)}`).join('\n')
    : '- Preserve existing core brand identity and functional structure.';

  return `You are an expert Senior Frontend Engineer and UI/UX Designer.
Your task is to redesign and improve the user interface and user experience of **${url}**${dom.pageTitle ? ` ("${dom.pageTitle}")` : ''}.

### Current Audit Context
- **Overall Score:** ${scores.overall ?? review.score ?? 'N/A'}/10
- **UI:** ${scores.ui ?? 'N/A'}/10 | **UX:** ${scores.ux ?? 'N/A'}/10 | **Accessibility:** ${scores.accessibility ?? 'N/A'}/10 | **SEO:** ${scores.seo ?? 'N/A'}/10 | **Performance:** ${scores.performance ?? 'N/A'}/10
- **DOM Snapshot:** ${dom.headings?.total ?? 'N/A'} headings, ${dom.buttons?.total ?? 'N/A'} buttons, ${dom.links?.total ?? 'N/A'} links, ${dom.images?.total ?? 'N/A'} images, ${dom.forms?.total ?? 'N/A'} forms.${dom.performance ? `
- **Page Weight:** ${formatWeight(dom.performance.weightKb)} in ${dom.performance.requests} requests` : ''}

### 1. Identified UI/UX Issues to Fix
${issuesSection}

### 2. Recommended Improvements
${suggestionsSection}

### 3. Existing Strengths to Preserve
${strengthsSection}

### 4. Layout, Typography, Colors & Spacing Guidelines
- **Layout & Structure:** Use a clean, responsive grid/flex architecture with clear visual hierarchy, generous breathing room, and mobile-first breakpoints (sm/md/lg/xl). Ensure primary CTAs sit prominently above the fold.
- **Typography:** Establish a crisp type scale (e.g., Plus Jakarta Sans or Inter for UI, JetBrains Mono for technical/metric labels) with clear contrast between display headings, body copy (15–16px, line-height 1.6), and micro-labels.
- **Color & Contrast:** Maintain WCAG AA/AAA contrast ratios (minimum 4.5:1 for body text). Use a cohesive, restrained palette with a clear primary accent, neutral surfaces, and semantic status colors (success, warning, error).
- **Spacing & Elevation:** Apply a consistent 4px/8px spacing rhythm (padding 16–32px inside cards, 24–32px section gaps), subtle 1px borders, and soft layered shadows or translucent glass surfaces.

### 5. Implementation Instructions
1. Recreate or refactor the interface using modern, semantic HTML5 and clean component-based styling (e.g., React + Tailwind CSS).
2. Fix every accessibility issue listed above (proper \`alt\` attributes, ARIA labels, keyboard focus rings, and form label associations).
3. Ensure all interactive elements (buttons, links, forms, navigation) have clear hover, focus-visible, and active states.
4. Optimize media loading and keep the DOM lean and maintainable.
5. Output complete, production-ready code with no placeholders.`;
}

function buildRecreatePrompt(result) {
  const url = result?.url || 'the reference website';
  const screenshotUrl = result?.screenshotUrl;
  const dom = result?.domData || {};
  const review = result?.review || {};

  const headingsTotal = dom.headings?.total ?? 'N/A';
  const h1Count = dom.headings?.h1Count ?? 'N/A';
  const h1List = dom.headings?.h1List?.length > 0
    ? dom.headings.h1List.map((h) => `"${h}"`).join(', ')
    : 'See reference screenshot';
  const buttonsTotal = dom.buttons?.total ?? 'N/A';
  const linksTotal = dom.links?.total ?? 'N/A';
  const imagesTotal = dom.images?.total ?? 'N/A';
  const formsTotal = dom.forms?.total ?? 'N/A';
  const inputsTotal = dom.inputs?.total ?? 'N/A';

  return `You are an expert Frontend Engineer specializing in pixel-accurate UI recreation.
Your task is to recreate the reference website **${url}**${dom.pageTitle ? ` ("${dom.pageTitle}")` : ''} as closely as possible.

### Critical Recreation Rules
- **Prioritize Visual Similarity:** Match the reference layout, proportions, and visual style faithfully. Do NOT redesign, modernize, or "improve" the UI.
- **No Invented Elements:** Do NOT invent sections, buttons, cards, badges, or decorative elements that are absent from the reference.
- **Use Available Reference Data:** Use the captured full-page screenshot${screenshotUrl ? ` (${screenshotUrl})` : ''} and the extracted DOM/analysis data below as your primary source of truth.
- **Asset & Font Fallbacks:** If exact proprietary fonts, icons, or images from the reference are unavailable, specify and use the closest visual alternatives (e.g., matching Google Fonts, Lucide/Heroicons, or proportional placeholder media).

### Reference Snapshot & Analysis Data
- **Target URL:** ${url}
- **Page Title:** ${dom.pageTitle || 'N/A'}
- **Language:** ${dom.language || 'N/A'}
- **DOM Counts:** ${headingsTotal} headings (${h1Count} H1: ${h1List}), ${buttonsTotal} buttons, ${linksTotal} links, ${imagesTotal} images, ${formsTotal} forms, ${inputsTotal} inputs.
- **Observed UI Summary:** ${review.ui || review.summary || 'Match the visual hierarchy and layout shown in the reference screenshot.'}

### 1. Overall Layout, Structure & Section Hierarchy
- Recreate the exact top-to-bottom section order, container max-widths, grid/flex columns, and alignment visible in the reference screenshot.
- Preserve the exact heading hierarchy (${headingsTotal} headings, starting with H1: ${h1List}) and content density.

### 2. Visual Style, Colors, Typography & Spacing
- **Colors:** Sample and match the exact background, surface, text, border, and accent colors from the reference screenshot.
- **Typography:** Match font families, weights, sizes, line-heights, and letter-spacing. If an exact font is unavailable, use the closest Google Font / system-ui fallback.
- **Spacing & Surfaces:** Replicate exact padding, margins, gaps, border-radius, shadows, and glass/surface effects without altering proportions.

### 3. Navigation, Buttons, Cards, Forms & Components
- **Navigation:** Recreate the header/navbar structure, link count/order (${linksTotal} links total on page), and any sticky/fixed behavior.
- **Buttons & CTAs:** Match button shapes, sizes, fills, borders, and labels (${buttonsTotal} buttons detected).
- **Cards & Forms:** Replicate card layouts, dividers, and form/input styling (${formsTotal} forms, ${inputsTotal} inputs) as shown in the reference.

### 4. Images, Icons & Visual Assets
- Account for all ${imagesTotal} image slots with matching aspect ratios, object-fit, and placement.
- Match icon style (stroke weight, size, and placement). Use closest alternatives only when original assets cannot be accessed.

### 5. Animations, Transitions & Interactions
- Replicate hover, focus, active, and transition states consistent with the reference UI without adding unrequested animations.

### 6. Responsive Layouts (Desktop, Tablet & Mobile)
- Implement responsive breakpoints so the layout adapts cleanly across Desktop (>=1024px), Tablet (768px–1023px), and Mobile (<768px) while preserving visual fidelity.

### 7. Component Structure & Implementation Requirements
- Build with clean, modular semantic HTML5 and component-based styling (e.g., React + Tailwind CSS).
- Output complete, runnable code with no omitted sections.`;
}

const MODES = [
  { id: 'improve', label: 'Improve this site', build: buildImprovementPrompt },
  { id: 'recreate', label: 'Recreate this site', build: buildRecreatePrompt },
];

export default function PromptGenerator({ result }) {
  const [modeId, setModeId] = useState('improve');
  const [copied, setCopied] = useState(false);
  const prompt = MODES.find((mode) => mode.id === modeId).build(result);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      // Clipboard API is blocked on plain http
      const textarea = document.createElement('textarea');
      textarea.value = prompt;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section aria-labelledby="prompt-title" className="grid lg:grid-cols-12 gap-8 lg:gap-12">
      <div className="lg:col-span-4">
        <h2 id="prompt-title" className="text-2xl font-semibold tracking-tight">Hand it to your coding assistant</h2>
        <p className="mt-2 text-muted leading-relaxed">
          This prompt includes everything the audit found. Paste it into Claude, Cursor or a similar tool.
        </p>
        <fieldset className="mt-6 space-y-3">
          <legend className="sr-only">What should the prompt ask for?</legend>
          {MODES.map(({ id, label }) => (
            <label key={id} className="flex items-center gap-3 cursor-pointer w-fit">
              <input
                type="radio"
                name="prompt-mode"
                checked={modeId === id}
                onChange={() => {
                  setModeId(id);
                  setCopied(false);
                }}
                className="w-4.5 h-4.5 accent-accent"
              />
              {label}
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          onClick={handleCopy}
          className="mt-6 h-11 px-5 rounded-md bg-accent hover:bg-accent-hover text-on-accent font-semibold flex items-center gap-2 transition-colors"
        >
          {copied ? <CheckIcon size={18} weight="bold" /> : <CopyIcon size={18} weight="bold" />}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy prompt'}</span>
        </button>
      </div>

      <pre tabIndex={0} aria-label="Prompt text" className="lg:col-span-8 max-h-80 overflow-y-auto rounded-lg bg-surface p-5 sm:p-6 text-[13px] leading-relaxed whitespace-pre-wrap break-words">
        {prompt}
      </pre>
    </section>
  );
}
