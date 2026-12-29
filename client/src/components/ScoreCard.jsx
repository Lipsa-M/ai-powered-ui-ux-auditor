import { CATEGORIES, getScoreTone, getVerdict } from '../utils/review';
import { getOverallScore } from '../utils/auditHistory';

export default function ScoreCard({ result }) {
  const review = result.review || {};
  const overall = getOverallScore(result);

  return (
    <section aria-label="Scores" className="grid lg:grid-cols-12 gap-10 lg:gap-12">
      <div className="lg:col-span-5">
        <p className={`font-semibold tracking-[-0.05em] leading-none ${getScoreTone(overall).text}`}>
          <span className="text-[8rem] sm:text-[10rem]">{overall ?? '–'}</span>
          <span className="text-3xl tracking-normal text-muted"> / 10</span>
        </p>
        <h2 className="mt-4 text-2xl font-semibold tracking-tight">{getVerdict(overall)}</h2>
        {review.summary && <p className="mt-2 text-muted leading-relaxed max-w-prose">{review.summary}</p>}
      </div>

      <dl className="lg:col-span-7 border-b border-line">
        {CATEGORIES.map(({ key, label }) => {
          const score = review.scores?.[key];
          const tone = getScoreTone(score);
          return (
            <div key={key} className="border-t border-line py-4 grid sm:grid-cols-[9.5rem_1fr] gap-x-6 gap-y-2">
              <dt className="flex sm:block items-baseline justify-between">
                <span className="font-semibold">{label}</span>
                <span className={`sm:block sm:mt-1 text-2xl font-semibold tabular-nums ${tone.text}`}>{score ?? '–'}</span>
              </dt>
              <dd className="sm:pt-2">
                <div className="h-1 rounded-full bg-line overflow-hidden">
                  <div className={`h-full ${tone.bar}`} style={{ width: `${(score ?? 0) * 10}%` }} />
                </div>
                {review[key] && <p className="mt-3 text-[15px] leading-relaxed text-muted">{review[key]}</p>}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
