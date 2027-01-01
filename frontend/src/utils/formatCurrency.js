const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

// formatCurrency(150000) -> "₹1,50,000.00"
export function formatCurrency(value) {
  if (value === undefined || value === null || value === '') return '-';
  return formatter.format(value);
}