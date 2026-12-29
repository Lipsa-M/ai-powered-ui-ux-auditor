import { useEffect, useState } from 'react';
import { CheckIcon } from '@phosphor-icons/react';
import { getHostname } from '../utils/auditHistory';

// Timed estimates: the server doesn't report progress
const STEPS = ['Opening the page', 'Taking a full-page screenshot', 'Reading the page structure', 'Writing the review'];
const STEP_MS = 3000;

export default function AnalysisLoader({ url }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
    }, STEP_MS);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="py-20 sm:py-28 flex flex-col sm:flex-row sm:items-center gap-12 sm:gap-20 sm:justify-center">
      <div aria-hidden="true" className="relative w-32 h-40 shrink-0 rounded-lg border-2 border-ink overflow-hidden p-4 space-y-3">
        <div className="h-2 w-10 rounded-sm bg-line" />
        <div className="h-12 rounded-sm bg-line" />
        <div className="h-2 rounded-sm bg-line" />
        <div className="h-2 w-3/4 rounded-sm bg-line" />
        <div className="animate-scan absolute inset-x-0 top-0 h-0.5 bg-accent" />
      </div>

      <div className="min-w-0">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight break-words">Auditing {getHostname(url)}</h1>
        <p className="mt-2 text-muted">This usually takes less than a minute.</p>
        <ol className="mt-7 space-y-2.5">
          {STEPS.map((text, index) => (
            <li
              key={text}
              aria-current={index === step ? 'step' : undefined}
              className={`flex items-center gap-3 ${index === step ? 'font-semibold' : 'text-muted'}`}
            >
              <span className="w-5 grid place-items-center">
                {index < step ? (
                  <CheckIcon size={18} weight="bold" className="text-accent" />
                ) : (
                  <span className={`w-2 h-2 rounded-full ${index === step ? 'bg-accent' : 'bg-line'}`} />
                )}
              </span>
              {text}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
