// For showing on screen, e.g. "05 Jan 2027"
export function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// For <input type="date">, which needs "2027-01-05"
export function toInputDate(value) {
  return value ? value.slice(0, 10) : '';
}