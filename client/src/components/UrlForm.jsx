import { useState } from 'react';
import { ArrowRightIcon, WarningCircleIcon } from '@phosphor-icons/react';
import ExampleScan from './ExampleScan';

const PRESETS = [
  { label: 'Stripe', url: 'https://stripe.com' },
  { label: 'Wikipedia', url: 'https://wikipedia.org' },
  { label: 'Hacker News', url: 'https://news.ycombinator.com' },
];

function normalizeUrl(value) {
  const trimmed = value.trim();
  const url = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  new URL(url); // throws if it isn't a URL
  return url;
}

export default function UrlForm({ onSubmit, errorMessage, initialUrl = '' }) {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [validationError, setValidationError] = useState('');
  const error = validationError || errorMessage;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      setValidationError('Enter a website address first.');
      return;
    }
    try {
      onSubmit(normalizeUrl(urlInput));
    } catch {
      setValidationError('That address doesn’t look right. Try something like example.com.');
    }
  };

  return (
    <div className="pt-10 sm:pt-16">
      <h1 className="text-[2.75rem] sm:text-6xl lg:text-7xl font-semibold tracking-[-0.035em] leading-[1.02] max-w-4xl">
        Find what’s wrong with your website
      </h1>

      <div className="mt-8 sm:mt-10 grid lg:grid-cols-12 gap-6 lg:gap-12 lg:items-start">
        <p className="lg:col-span-5 text-lg text-muted leading-relaxed">
          Paste a link. You get scores for design, accessibility and SEO, and a clear list of what to fix.
        </p>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col sm:flex-row gap-2 sm:gap-0 sm:rounded-lg sm:border-2 sm:border-ink sm:p-1.5 sm:focus-within:border-accent transition-colors"
          >
            <input
              type="text"
              inputMode="url"
              autoCapitalize="none"
              spellCheck="false"
              aria-label="Website address"
              aria-invalid={!!error}
              aria-describedby={error ? 'url-error' : undefined}
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setValidationError('');
              }}
              placeholder="yourwebsite.com"
              className="shrink-0 sm:shrink sm:flex-1 min-w-0 h-13 px-4 text-lg bg-transparent placeholder:text-muted rounded-lg border-2 border-ink sm:border-0 focus:outline-none focus:border-accent"
            />
            <button
              type="submit"
              className="h-13 px-6 rounded-lg sm:rounded-md bg-accent hover:bg-accent-hover text-on-accent font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              Run audit
              <ArrowRightIcon size={18} weight="bold" />
            </button>
          </form>

          {error && (
            <p id="url-error" role="alert" className="mt-3 flex items-start gap-2 text-high">
              <WarningCircleIcon size={20} className="mt-0.5 shrink-0" />
              <span className="min-w-0 break-words">{error}</span>
            </p>
          )}

          <p className="mt-4 text-muted">
            Or try{' '}
            {PRESETS.map(({ label, url }, index) => (
              <span key={url}>
                {index > 0 && (index === PRESETS.length - 1 ? ' or ' : ', ')}
                <button
                  type="button"
                  onClick={() => onSubmit(url)}
                  className="text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-accent transition-colors"
                >
                  {label}
                </button>
              </span>
            ))}
          </p>
        </div>
      </div>

      <ExampleScan />
    </div>
  );
}
