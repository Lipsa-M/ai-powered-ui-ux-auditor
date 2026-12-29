// Everything read from the page, in sections that open on click

function Group({ title, summary, children }) {
  return (
    <details className="group border-b border-line">
      <summary className="py-4 flex items-baseline justify-between gap-6 list-none [&::-webkit-details-marker]:hidden">
        <span className="font-semibold group-open:text-accent">{title}</span>
        <span className="text-[15px] text-muted text-right">{summary}</span>
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  );
}

function Rows({ rows }) {
  return (
    <dl className="space-y-3">
      {rows.map(([label, value, missing], index) => (
        <div key={index} className="grid sm:grid-cols-[11rem_1fr] gap-x-6">
          <dt className="text-muted break-words">{label}</dt>
          <dd className={`min-w-0 break-words ${missing ? 'text-high' : ''}`}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const plural = (count = 0, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
const None = ({ children }) => <p className="text-muted">{children}</p>;
const metaRow = (label, value) => [label, value || 'Missing', !value];

export default function DomInspector({ domData }) {
  const { headings = {}, buttons = {}, inputs = {}, links = {}, images = {}, meta = {} } = domData;
  const language = domData.language === 'Not specified' ? '' : domData.language;

  const headingRows = [
    ...(headings.h1List || []).map((text) => ['H1', text]),
    ...(headings.h2Sample || []).map((text) => ['H2', text]),
  ];
  const fieldTypes = Object.entries(inputs.byType || {});

  return (
    <div className="border-t border-line">
      <Group title="Page details" summary="Title, description, language">
        <Rows
          rows={[
            metaRow('Title', domData.pageTitle),
            metaRow('Description', meta.description),
            metaRow('Mobile viewport', meta.viewport),
            metaRow('Language', language),
          ]}
        />
      </Group>

      <Group title="Headings" summary={`${headings.total ?? 0} found`}>
        {headingRows.length > 0 ? <Rows rows={headingRows} /> : <None>No H1 or H2 headings on this page.</None>}
      </Group>

      <Group title="Links" summary={`${links.internal ?? 0} internal, ${links.external ?? 0} external`}>
        {links.samples?.length > 0 ? (
          <Rows rows={links.samples.map(({ text, href }) => [text, href])} />
        ) : (
          <None>No links with text on this page.</None>
        )}
      </Group>

      <Group title="Images" summary={`${images.missingAlt ?? 0} of ${images.total ?? 0} without alt text`}>
        {images.samples?.length > 0 ? (
          <Rows rows={images.samples.map(({ src, alt, hasAlt }) => [src || 'No source', hasAlt ? alt || 'Marked as decorative' : 'No alt text', !hasAlt])} />
        ) : (
          <None>No images on this page.</None>
        )}
      </Group>

      <Group title="Buttons and form fields" summary={`${plural(buttons.total, 'button')}, ${plural(inputs.total, 'field')}`}>
        {buttons.sampleTexts?.length > 0 || fieldTypes.length > 0 ? (
          <Rows
            rows={[
              ...(buttons.sampleTexts?.length > 0 ? [['Button text', buttons.sampleTexts.join(', ')]] : []),
              ...fieldTypes.map(([type, count]) => [`Field: ${type}`, count]),
            ]}
          />
        ) : (
          <None>No buttons or form fields on this page.</None>
        )}
      </Group>
    </div>
  );
}
