import { useState } from 'react';
import { SEVERITIES, getSeverity } from '../utils/review';

const FILTERS = ['all', 'high', 'medium', 'low'];

export default function IssuesList({ issues = [] }) {
  const [filter, setFilter] = useState('all');

  const count = (level) => (level === 'all' ? issues.length : issues.filter((issue) => getSeverity(issue) === level).length);
  const visible = filter === 'all' ? issues : issues.filter((issue) => getSeverity(issue) === filter);

  return (
    <section aria-labelledby="issues-title">
      <h2 id="issues-title" className="text-2xl font-semibold tracking-tight">What to fix</h2>

      {issues.length === 0 ? (
        <p className="mt-3 text-muted">This audit found no issues.</p>
      ) : (
        <>
          <div role="group" aria-label="Filter by severity" className="mt-4 flex flex-wrap gap-x-6 border-b border-line">
            {FILTERS.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={filter === level}
                disabled={count(level) === 0}
                onClick={() => setFilter(level)}
                className={`-mb-px py-2.5 border-b-2 transition-colors disabled:opacity-50 ${
                  filter === level ? 'border-ink font-semibold' : 'border-transparent text-muted enabled:hover:text-ink'
                }`}
              >
                {level === 'all' ? 'All' : SEVERITIES[level].label} <span className="tabular-nums">{count(level)}</span>
              </button>
            ))}
          </div>

          <ul className="divide-y divide-line">
            {visible.map((issue, index) => {
              const severity = SEVERITIES[getSeverity(issue)];
              return (
                <li key={issue.id || index} className="py-6">
                  <p className="flex flex-wrap items-center gap-x-2 text-sm">
                    <span className={`w-2 h-2 rounded-full ${severity.dot}`} />
                    <span className={`font-semibold ${severity.text}`}>{severity.label}</span>
                    {issue.category && <span className="text-muted">in {issue.category}</span>}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold leading-snug">{issue.title}</h3>
                  <p className="mt-1.5 text-muted leading-relaxed">{issue.description}</p>
                  {issue.target && (
                    <p className="mt-2 text-sm text-muted">
                      Look at <code className="text-ink break-words">{issue.target}</code>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
