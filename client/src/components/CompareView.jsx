import { ArrowLeftIcon } from '@phosphor-icons/react';
import { formatDate, getHostname, getOverallScore } from '../utils/auditHistory';
import { CATEGORIES, getSeverity } from '../utils/review';

const countIssues = (result, level) => (result.review?.issues || []).filter((issue) => getSeverity(issue) === level).length;

// higher: true means a bigger number is better
const ROWS = [
  { label: 'Overall', higher: true, get: getOverallScore },
  ...CATEGORIES.map(({ key, label }) => ({ label, higher: true, get: (r) => r.review?.scores?.[key] })),
  { label: 'High severity issues', higher: false, get: (r) => countIssues(r, 'high') },
  { label: 'Medium severity issues', higher: false, get: (r) => countIssues(r, 'medium') },
  { label: 'Low severity issues', higher: false, get: (r) => countIssues(r, 'low') },
  { label: 'Images without alt text', higher: false, get: (r) => r.domData?.images?.missingAlt },
  { label: 'Fields without a label', higher: false, get: (r) => r.domData?.inputs?.missingLabel },
  { label: 'Buttons without a name', higher: false, get: (r) => r.domData?.buttons?.withoutText },
];

export default function CompareView({ audits, onBack }) {
  return (
    <div className="pt-6 sm:pt-10">
      <button type="button" onClick={onBack} className="flex items-center gap-2 text-muted hover:text-ink transition-colors">
        <ArrowLeftIcon size={18} />
        Back
      </button>
      <h1 className="mt-6 text-4xl sm:text-5xl font-semibold tracking-[-0.03em]">Compare audits</h1>
      <p className="mt-3 text-muted">Scores are out of 10. The better result in each row is in green.</p>

      <div className="mt-10 overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="align-bottom">
              <th scope="col" className="pb-4 pr-4"><span className="sr-only">Check</span></th>
              {audits.map(({ id, result }) => (
                <th key={id} scope="col" className="pb-4 pl-4 w-[30%]">
                  <span className="block text-lg font-semibold break-words">{getHostname(result.url)}</span>
                  <span className="block font-normal text-[15px] text-muted">{formatDate(result.timestamp)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(({ label, higher, get }) => {
              const values = audits.map(({ result }) => get(result) ?? null);
              const [a, b] = values;
              const comparable = a !== null && b !== null && a !== b;
              const best = comparable ? (higher ? Math.max(a, b) : Math.min(a, b)) : null;

              return (
                <tr key={label} className="border-t border-line">
                  <th scope="row" className="py-4 pr-4 font-normal">{label}</th>
                  {values.map((value, index) => {
                    const isBest = best !== null && value === best;
                    return (
                      <td key={audits[index].id} className={`py-4 pl-4 text-lg tabular-nums ${isBest ? 'font-semibold text-accent' : 'text-muted'}`}>
                        {value ?? '–'}
                        {isBest && <span className="sr-only"> (better)</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
