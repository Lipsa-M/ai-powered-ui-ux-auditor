import Logo from './Logo';
import { getHostname, getOverallScore } from '../utils/auditHistory';
import { CATEGORIES, SEVERITIES, getScoreTone, getSeverity, getSourceLabel, getVerdict } from '../utils/review';

const heading = 'text-[15pt] font-semibold tracking-tight';

// Hidden on screen. This is the PDF: page size, margins and footer are set in index.css.
export default function PrintReport({ result }) {
  const { review = {}, domData = {}, screenshotUrl } = result;
  const { scores = {}, issues = [], strengths = [], suggestions = [] } = review;
  const overall = getOverallScore(result);
  const source = getSourceLabel(review);

  const counts = [
    ['Headings', domData.headings?.total],
    ['Links', domData.links?.total],
    ['Images', domData.images?.total],
    ['Images without alt text', domData.images?.missingAlt],
    ['Buttons', domData.buttons?.total],
    ['Buttons without a name', domData.buttons?.withoutText],
    ['Form fields', domData.inputs?.total],
    ['Fields without a label', domData.inputs?.missingLabel],
  ];

  return (
    <article className="report hidden print:block text-[10pt] leading-[1.5] text-ink">
      <header>
        <div className="flex items-center justify-between text-muted">
          <span className="flex items-center gap-2 text-ink font-semibold">
            <Logo className="w-5 h-5" />
            UIReviewer
          </span>
          <span>{new Date(result.timestamp).toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </div>
        <h1 className="mt-10 text-[30pt] font-semibold tracking-[-0.03em] leading-[1.05] break-words">{getHostname(result.url)}</h1>
        <p className="mt-2 text-muted break-all">
          {result.url}
          {source && <span className="block">{source}</span>}
        </p>
      </header>

      <section className="keep-together mt-8 grid grid-cols-[42mm_1fr] gap-8 items-center rounded-lg bg-surface p-6">
        <p className={`font-semibold leading-none ${getScoreTone(overall).text}`}>
          <span className="text-[60pt] tracking-[-0.05em]">{overall ?? '–'}</span>
          <span className="text-[13pt] text-muted"> / 10</span>
        </p>
        <div>
          <h2 className={heading}>{getVerdict(overall)}</h2>
          {review.summary && <p className="mt-1.5">{review.summary}</p>}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="sr-only">Scores</h2>
        {CATEGORIES.map(({ key, label }) => {
          const tone = getScoreTone(scores[key]);
          return (
            <div key={key} className="keep-together grid grid-cols-[30mm_10mm_1fr] gap-x-4 py-3 border-t border-line">
              <p className="font-semibold">{label}</p>
              <p className={`font-semibold tabular-nums ${tone.text}`}>{scores[key] ?? '–'}</p>
              <div className="pt-[1.7mm]">
                <div className="h-[1mm] rounded-full bg-line overflow-hidden">
                  <div className={`h-full ${tone.bar}`} style={{ width: `${(scores[key] ?? 0) * 10}%` }} />
                </div>
                {review[key] && <p className="mt-2 text-muted">{review[key]}</p>}
              </div>
            </div>
          );
        })}
      </section>

      <section className="mt-10">
        <h2 className={heading}>What to fix</h2>
        {issues.length === 0 && <p className="mt-2">This audit found no issues.</p>}
        <div className="mt-3">
          {issues.map((issue, index) => {
            const severity = SEVERITIES[getSeverity(issue)];
            return (
              <div key={issue.id || index} className="keep-together grid grid-cols-[30mm_1fr] gap-x-4 py-3.5 border-t border-line">
                <p className={`flex items-center gap-2 self-start font-semibold ${severity.text}`}>
                  <span className={`w-2 h-2 rounded-full ${severity.dot}`} />
                  {severity.label}
                </p>
                <div>
                  <h3 className="font-semibold">{issue.title}</h3>
                  <p className="mt-0.5 text-muted">{issue.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {suggestions.length > 0 && (
        <section className="mt-10">
          <h2 className={heading}>Ideas to improve it</h2>
          <ol className="mt-4 space-y-2.5">
            {suggestions.map((item, index) => (
              <li key={index} className="keep-together grid grid-cols-[8mm_1fr]">
                <span className="font-semibold text-accent tabular-nums">{index + 1}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {strengths.length > 0 && (
        <section className="mt-10">
          <h2 className={heading}>What works well</h2>
          <ul className="mt-4 space-y-2.5">
            {strengths.map((item, index) => (
              <li key={index} className="keep-together grid grid-cols-[8mm_1fr]">
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 mt-[0.8mm] text-accent" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m3 8.500 3.500 3.500L13 4.500" />
                </svg>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="keep-together mt-10">
        <h2 className={heading}>On the page</h2>
        <dl className="mt-4 grid grid-cols-4 gap-x-6 gap-y-5">
          {counts.map(([label, value]) => (
            <div key={label} className="border-t border-line pt-2.5 flex flex-col">
              <dt className="order-2 text-muted text-[9pt] leading-tight">{label}</dt>
              <dd className="order-1 text-[16pt] font-semibold leading-tight tabular-nums">{value ?? '–'}</dd>
            </div>
          ))}
        </dl>
      </section>

      {screenshotUrl && (
        <section className="keep-together mt-10">
          <h2 className={heading}>Top of the page</h2>
          <img
            src={screenshotUrl}
            alt={`Screenshot of ${result.url}`}
            className="mt-4 w-full max-h-[105mm] object-cover object-top rounded-lg border border-line"
          />
        </section>
      )}
    </article>
  );
}
