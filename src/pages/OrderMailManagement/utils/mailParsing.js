// Utilities for parsing and cleaning mail content

// Convert HTML to plain text (client-side DOM)
export function stripHtml(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

// Remove common footer/signature parts and return plain text
export function stripHtmlAndFooter(html) {
  // Remove HTML comments and style blocks
  html = html.replace(/<!--([\s\S]*?)-->/g, '');
  html = html.replace(/<style([\s\S]*?)<\/style>/gi, '');

  // Convert to text
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  let text = tmp.textContent || tmp.innerText || '';

  // Cut after common footer keywords
  const cutKeywords = [
    '--',
    'Bu iletiyi',
    'unsubscribe',
    'adresine e-posta gönderin',
    'adresini ziyaret edin',
    'Google Grupları',
    'Resmi Duyurular e-posta grubu'
  ];
  for (const key of cutKeywords) {
    const idx = text.indexOf(key);
    if (idx !== -1) {
      text = text.substring(0, idx).trim();
      break;
    }
  }
  return text;
}

// Parse mail body for common fields (TR/EN)
export function parseMailBody(body) {
  if (!body) return {};
  // Remove HTML tags
  const text = body.replace(/<[^>]+>/g, ' ');
  const patterns = [
    { key: 'quoteNo', regex: /(?:Teklif No|Quote No)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'companyName', regex: /(?:Firma|Company)\s*[:\-–]?\s*([\w\s\.\-\'\"]+)/i },
    { key: 'quantity', regex: /(?:Miktar|Adet|Quantity)\s*[:\-–]?\s*(\d+)/i },
    { key: 'deadline', regex: /(?:Son Tarih|Deadline)\s*[:\-–]?\s*([\d\-\.\/]+)/i },
    { key: 'customerProjectNo', regex: /(?:Müşteri Proje No|Customer Project No)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'partCode', regex: /(?:Parça Kodu|Part Code)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'drawingNo', regex: /(?:Resim No|Drawing No)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'libalCode', regex: /(?:Libal Kodu|Libal Code)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'batchQty', regex: /(?:Parti Miktarı|Batch Qty)\s*[:\-–]?\s*(\d+)/i },
    { key: 'date', regex: /(?:Tarih|Date)\s*[:\-–]?\s*([\d\-\.\/]+)/i },
  ];
  const result = {};
  for (const { key, regex } of patterns) {
    const match = text.match(regex);
    if (match && match[1]) result[key] = match[1].trim();
  }
  return result;
}
