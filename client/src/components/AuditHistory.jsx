import { useState } from 'react';
import { ArrowDownIcon, ArrowUpIcon, TrashIcon } from '@phosphor-icons/react';
import { formatDate, getHostname, getOverallScore, getScoreChange } from '../utils/auditHistory';
import { getScoreTone } from '../utils/review';

export default function AuditHistory({ history, onOpen, onCompare, onRemove, onClear }) {
  const [selected, setSelected] = useState([]);

  if (history.length === 0) return null;

  const toggleSelected = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(-2)));
  };

  const handleRemove = (id) => {
    setSelected((prev) => prev.filter((item) => item !== id));
    onRemove(id);
  };

  const handleClear = () => {
    setSelected([]);
    onClear();
  };

  return (
    <section className="mt-20 sm:mt-28" aria-labelledby="history-title">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5">
        <div>
          <h2 id="history-title" className="text-2xl font-semibold tracking-tight">Your recent audits</h2>
          <p className="mt-1 text-muted">Saved in this browser. Tick two to compare them.</p>
        </div>
        <div className="flex items-center gap-5">
          <button type="button" onClick={handleClear} className="text-muted hover:text-ink transition-colors">
            Clear all
          </button>
          <button
            type="button"
            onClick={() => onCompare(selected)}
            disabled={selected.length !== 2}
            className="h-11 px-5 rounded-md font-semibold bg-accent text-on-accent enabled:hover:bg-accent-hover disabled:bg-surface disabled:text-muted transition-colors"
          >
            Compare
          </button>
        </div>
      </div>

      <ul className="border-t border-line">
        {history.map((audit, index) => {
          const { result } = audit;
          const host = getHostname(result.url);
          const date = formatDate(result.timestamp);
          const score = getOverallScore(result);
          const change = getScoreChange(history, index);

          return (
            <li key={audit.id} className="flex items-center gap-4 border-b border-line">
              <input
                type="checkbox"
                checked={selected.includes(audit.id)}
                onChange={() => toggleSelected(audit.id)}
                aria-label={`Select ${host}, ${date}, to compare`}
                className="w-4.5 h-4.5 shrink-0 accent-accent cursor-pointer"
              />
              <button type="button" onClick={() => onOpen(audit)} className="group flex-1 min-w-0 py-4 flex items-center gap-4 text-left">
                <span className="flex-1 min-w-0 sm:flex sm:items-baseline sm:gap-4">
                  <span className="block truncate text-lg font-semibold group-hover:text-accent transition-colors">{host}</span>
                  <span className="block shrink-0 text-[15px] text-muted">{date}</span>
                </span>
                {change !== null && change !== 0 && (
                  <span title="Change since the last audit of this page" className={`flex items-center gap-0.5 tabular-nums ${change > 0 ? 'text-accent' : 'text-high'}`}>
                    {change > 0 ? <ArrowUpIcon size={14} weight="bold" /> : <ArrowDownIcon size={14} weight="bold" />}
                    {Math.abs(change)}
                  </span>
                )}
                <span className={`w-8 text-right text-2xl font-semibold tabular-nums ${getScoreTone(score).text}`}>{score ?? '–'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleRemove(audit.id)}
                aria-label={`Delete audit of ${host}, ${date}`}
                className="p-2.5 -mr-2.5 rounded-md text-muted hover:text-high transition-colors"
              >
                <TrashIcon size={18} />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
