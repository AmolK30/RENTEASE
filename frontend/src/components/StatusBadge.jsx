export default function StatusBadge({ status }) {
  const normalized = (status || '').toUpperCase();

  let cls = 'status-badge ';
  if (['AVAILABLE', 'APPROVED', 'COMPLETED'].includes(normalized)) {
    cls += 'status-available';
  } else if (normalized === 'PENDING') {
    cls += 'status-pending';
  } else if (normalized === 'ACTIVE') {
    cls += 'status-active';
  } else {
    cls += 'status-rejected';
  }

  return <span className={cls}>{normalized}</span>;
}
