import { formatWeight } from '../utils/review';

export default function DomStatsGrid({ domData }) {
  const { headings, links, images, buttons, inputs, forms, structure, performance } = domData;

  const stats = [
    { label: 'Headings', value: headings?.total, note: `${headings?.h1Count ?? 0} main (H1)`, warn: headings?.h1Count !== 1 },
    { label: 'Links', value: links?.total, note: `${links?.empty ?? 0} without text`, warn: links?.empty > 0 },
    { label: 'Images', value: images?.total, note: `${images?.missingAlt ?? 0} without alt text`, warn: images?.missingAlt > 0 },
    { label: 'Buttons', value: buttons?.total, note: `${buttons?.withoutText ?? 0} without a name`, warn: buttons?.withoutText > 0 },
    { label: 'Form fields', value: inputs?.total, note: `${inputs?.missingLabel ?? 0} without a label`, warn: inputs?.missingLabel > 0 },
    { label: 'Navigation areas', value: structure?.navCount, note: structure?.hasHeader ? 'Has a header' : 'No header', warn: !structure?.hasHeader },
    // Audits saved before page weight was measured show the older counts instead
    ...(performance
      ? [
          { label: 'Page weight', value: formatWeight(performance.weightKb), note: 'Downloaded on first visit', warn: performance.weightKb > 2048 },
          { label: 'Requests', value: performance.requests, warn: false },
        ]
      : [
          { label: 'Forms', value: forms?.total },
          { label: 'Footers', value: structure?.footerCount },
        ]),
  ];

  return (
    <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
      {stats.map(({ label, value, note, warn }) => (
        <div key={label} className="border-t border-line pt-4 flex flex-col">
          <dt className="order-2 mt-1 font-semibold">{label}</dt>
          <dd className="order-1 text-4xl font-semibold tracking-tight tabular-nums">{value ?? 0}</dd>
          {note && <dd className={`order-3 text-[15px] ${warn ? 'text-medium' : 'text-muted'}`}>{note}</dd>}
        </div>
      ))}
    </dl>
  );
}
