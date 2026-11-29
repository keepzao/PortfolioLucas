// Calendar month in the configured product timezone, and the mapping between calendar months
// and the prototype's stable roadmap ids (M01 = August 2026, per CLAUDE.md "Nomenclatura").
// The mapping says which roadmap bucket a month PLANS for. It never implies shipment.

export const ROADMAP_EPOCH = { year: 2026, month: 8 }; // M01

/** @returns {{id:string, year:number, month:number, label:string, timezone:string}} */
export function calendarMonth(now = new Date(), timezone = 'Europe/Madrid') {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(now).filter((p) => p.type !== 'literal').map((p) => [p.type, p.value]));
  const year = Number(parts.year), month = Number(parts.month);
  const label = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, month: 'long', year: 'numeric' }).format(now);
  return { id: `${parts.year}-${parts.month}`, year, month, day: Number(parts.day), label, timezone };
}

/** "2026-11" → "M04"; months before the epoch map to "prod". */
export function roadmapIdForMonth(monthId) {
  const [y, m] = monthId.split('-').map(Number);
  const n = (y - ROADMAP_EPOCH.year) * 12 + (m - ROADMAP_EPOCH.month) + 1;
  return n <= 0 ? 'prod' : 'M' + String(n).padStart(2, '0');
}

/** "M04" → "2026-11"; "prod" → null. */
export function monthForRoadmapId(id) {
  const m = /^M(\d{2,})$/.exec(id);
  if (!m) return null;
  const idx = ROADMAP_EPOCH.month - 1 + Number(m[1]) - 1;
  return `${ROADMAP_EPOCH.year + Math.floor(idx / 12)}-${String((idx % 12) + 1).padStart(2, '0')}`;
}

export function formatDate(iso, timezone = 'Europe/Madrid') {
  if (!iso) return null;
  return new Intl.DateTimeFormat('en-GB', { timeZone: timezone, day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso));
}
