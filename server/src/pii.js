const PATTERNS = [
  { label: 'EMAIL', regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi },
  { label: 'UPI', regex: /\b[a-z0-9._-]{2,}@(?:upi|okaxis|okhdfcbank|okicici|oksbi|ybl|paytm|ibl|axl)\b/gi },
  { label: 'PAN', regex: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g },
  { label: 'AADHAAR', regex: /\b[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}\b/g },
  { label: 'PHONE', regex: /(?<!\d)(?:\+91[\s-]?)?[6-9]\d{9}(?!\d)/g }
];

export function maskPii(text) {
  let masked = String(text ?? '');
  const map = new Map();
  const counters = {};

  for (const { label, regex } of PATTERNS) {
    masked = masked.replace(regex, (match) => {
      for (const [token, original] of map.entries()) {
        if (original === match) return token;
      }
      counters[label] = (counters[label] || 0) + 1;
      const token = `[${label}_${counters[label]}]`;
      map.set(token, match);
      return token;
    });
  }

  return { masked, map };
}

export function restorePii(value, map) {
  if (!map || map.size === 0) return value;
  if (typeof value === 'string') {
    let out = value;
    for (const [token, original] of map.entries()) {
      out = out.split(token).join(original);
    }
    return out;
  }
  if (Array.isArray(value)) {
    return value.map((item) => restorePii(item, map));
  }
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = restorePii(v, map);
    }
    return out;
  }
  return value;
}
