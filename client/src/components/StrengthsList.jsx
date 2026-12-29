import { CheckIcon } from '@phosphor-icons/react';

export default function StrengthsList({ strengths = [] }) {
  if (strengths.length === 0) return null;

  return (
    <section aria-labelledby="strengths-title">
      <h2 id="strengths-title" className="text-2xl font-semibold tracking-tight">What works well</h2>
      <ul className="mt-5 space-y-4">
        {strengths.map((strength, index) => (
          <li key={index} className="grid grid-cols-[1.75rem_1fr] leading-relaxed">
            <CheckIcon size={18} weight="bold" className="mt-1 text-accent" />
            <span className="min-w-0 break-words">{strength}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
