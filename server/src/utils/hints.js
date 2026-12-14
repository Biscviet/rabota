export const WORK_START = 8;
export const WORK_END = 20; // последний слот 19:00-20:00
export const SLOTS = Array.from({ length: WORK_END - WORK_START }, (_, i) => WORK_START + i); // [8..19]
export const MAX_DAYS_AHEAD = 14;

export const isValidSlot = (slot) => SLOTS.includes(Number(slot));

export const slotLabel = (h) =>
  `${String(h).padStart(2, '0')}:00-${String(h + 1).padStart(2, '0')}:00`;

export const parseDate = (s) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s ?? '') ? new Date(`${s}T00:00:00`) : null;

export const formatDate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const todayStr = () => formatDate(new Date());

export const addDays = (dateStr, n) => {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + n);
  return formatDate(d);
};

export const inBookingWindow = (dateStr) =>
  dateStr >= todayStr() && dateStr <= addDays(todayStr(), MAX_DAYS_AHEAD);

export function isSlotInPast(dateStr, slot) {
  const now = new Date();
  if (dateStr !== formatDate(now)) return dateStr < formatDate(now);
  return Number(slot) <= now.getHours();
}