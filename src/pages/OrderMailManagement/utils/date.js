// Date utility functions used across OrderMailManagement

// Normalize various date string formats to yyyy-MM-dd for input[type="date"]
export function formatDateInputValue(val) {
  if (!val) return '';
  // Already yyyy-MM-dd
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  // dd.MM.yyyy
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(val)) {
    const [d, m, y] = val.split('.');
    return `${y}-${m}-${d}`;
  }
  // dd/MM/yyyy
  const slashDMY = val.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (slashDMY) {
    const [, dd, mm, yyyy] = slashDMY;
    return `${yyyy}-${mm}-${dd}`;
  }
  // yyyy/MM/dd
  const slashYMD = val.match(/^(\d{4})\/(\d{2})\/(\d{2})/);
  if (slashYMD) {
    const [, yyyy, mm, dd] = slashYMD;
    return `${yyyy}-${mm}-${dd}`;
  }
  // Fallback to Date parsing
  const dt = new Date(val);
  if (!isNaN(dt)) return dt.toISOString().slice(0, 10);
  return '';
}
