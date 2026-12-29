// Shared wording and colours for scores and issues (screen and PDF)

export const CATEGORIES = [
  { key: 'ui', label: 'Visual design' },
  { key: 'ux', label: 'Ease of use' },
  { key: 'accessibility', label: 'Accessibility' },
  { key: 'seo', label: 'SEO' },
  { key: 'performance', label: 'Performance' },
];

export const SEVERITIES = {
  high: { label: 'High', text: 'text-high', dot: 'bg-high' },
  medium: { label: 'Medium', text: 'text-medium', dot: 'bg-medium' },
  low: { label: 'Low', text: 'text-low', dot: 'bg-low' },
};

export function getSeverity(issue) {
  const level = issue.severity?.toLowerCase();
  return level in SEVERITIES ? level : 'low';
}

export function getScoreTone(score) {
  if (score == null) return { text: 'text-muted', bar: 'bg-muted' };
  if (score >= 8) return { text: 'text-accent', bar: 'bg-accent' };
  if (score >= 6) return { text: 'text-medium', bar: 'bg-medium' };
  return { text: 'text-high', bar: 'bg-high' };
}

export function getVerdict(score) {
  if (score == null) return 'No overall score';
  if (score >= 8) return 'In good shape';
  if (score >= 6) return 'Decent, with things to fix';
  if (score >= 4) return 'Needs work';
  return 'Needs a lot of work';
}

export function formatWeight(kb) {
  return kb < 1024 ? `${kb} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

// Audits saved before the server reported a source return null
export function getSourceLabel(review) {
  if (review?.source === 'ai') return 'Reviewed by Gemini';
  if (review?.source === 'rules') return 'Rule-based review';
  return null;
}
