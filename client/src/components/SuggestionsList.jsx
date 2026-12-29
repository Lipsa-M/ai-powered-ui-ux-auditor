export default function SuggestionsList({ suggestions = [] }) {
  if (suggestions.length === 0) return null;

  return (
    <section aria-labelledby="suggestions-title">
      <h2 id="suggestions-title" className="text-2xl font-semibold tracking-tight">Ideas to improve it</h2>
      <ol className="mt-5 space-y-4">
        {suggestions.map((suggestion, index) => (
          <li key={index} className="grid grid-cols-[1.75rem_1fr] leading-relaxed">
            <span className="font-semibold text-accent tabular-nums">{index + 1}</span>
            <span className="min-w-0 break-words">{suggestion}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
