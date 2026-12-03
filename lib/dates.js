// Date helpers use India Standard Time (IST) for calendar and delivery dates.
// Date-only values are represented by the instant at IST midnight so database
// lookups stay consistent on both Indian machines and UTC hosted servers.
import { format as dateFnsFormat, parseISO as dateFnsParseISO, isBefore, isAfter } from 'date-fns';

const IST_OFFSET_MS = 330 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const IST_DATE_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const getISTDateParts = (date) => {
  const parts = IST_DATE_FORMATTER.formatToParts(new Date(date));
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
  };
};

const makeISTDate = (year, month, day) =>
  new Date(Date.UTC(year, month - 1, day) - IST_OFFSET_MS);

const toLocalCalendarDate = (date) => {
  const { year, month, day } = getISTDateParts(date);
  // Rebuild the IST calendar date in local time for date-fns formatting tokens.
  return new Date(year, month - 1, day, 12);
};

// Parse YYYY-MM-DD as a delivery date at IST midnight. Other ISO timestamps
// retain normal date-fns parsing semantics.
export const parseISO = (value) => {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00+05:30`);
  }
  return dateFnsParseISO(value);
};

export const startOfDay = (date) => {
  const { year, month, day } = getISTDateParts(date);
  return makeISTDate(year, month, day);
};

export const startOfMonth = (date) => {
  const { year, month } = getISTDateParts(date);
  return makeISTDate(year, month, 1);
};

export const endOfMonth = (date) => {
  const { year, month } = getISTDateParts(date);
  return makeISTDate(year, month + 1, 0);
};

export const eachDayOfInterval = ({ start, end }) => {
  const startParts = getISTDateParts(start);
  const endParts = getISTDateParts(end);
  let dayTimestamp = Date.UTC(startParts.year, startParts.month - 1, startParts.day);
  const endTimestamp = Date.UTC(endParts.year, endParts.month - 1, endParts.day);
  const days = [];

  for (; dayTimestamp <= endTimestamp; dayTimestamp += DAY_MS) {
    const day = new Date(dayTimestamp);
    days.push(makeISTDate(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate()));
  }

  return days;
};

export const addDays = (date, amount) => {
  const { year, month, day } = getISTDateParts(date);
  const shifted = new Date(Date.UTC(year, month - 1, day + Math.trunc(amount)));
  return makeISTDate(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, shifted.getUTCDate());
};

const shiftMonth = (date, amount) => {
  const { year, month, day } = getISTDateParts(date);
  const targetMonth = new Date(Date.UTC(year, month - 1 + amount, 1));
  const targetYear = targetMonth.getUTCFullYear();
  const targetMonthNumber = targetMonth.getUTCMonth() + 1;
  const lastDay = new Date(Date.UTC(targetYear, targetMonthNumber, 0)).getUTCDate();
  return makeISTDate(targetYear, targetMonthNumber, Math.min(day, lastDay));
};

export const addMonths = (date, amount) => shiftMonth(date, amount);
export const subMonths = (date, amount) => shiftMonth(date, -amount);

export const format = (date, token, options) =>
  dateFnsFormat(toLocalCalendarDate(date), token, options);

// Convert JS getDay() (0=sun) to our weekday (0=mon).
export const jsToAppWeekday = (jsDay) => (jsDay === 0 ? 6 : jsDay - 1);

// Convert our weekday (0=mon) to JS getDay() (0=sun).
export const appToJsWeekday = (appDay) => (appDay === 6 ? 0 : appDay + 1);

export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const WEEKDAY_LABELS_HI = ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'];

export const formatDate = (date) => format(date, 'd MMM');
export const formatDateFull = (date) => format(date, 'd MMM yyyy');
export const formatMonth = (date) => format(date, 'MMMM yyyy');
export const formatMonthParam = (date) => format(date, 'yyyy-MM');

export const getDaysInMonth = (date) =>
  eachDayOfInterval({ start: startOfMonth(date), end: endOfMonth(date) });

export const getDayNumber = (date) => getISTDateParts(date).day;

// Return the app weekday for a date, independent of the host machine timezone.
export const getWeekdayForDate = (date) => {
  const { year, month, day } = getISTDateParts(date);
  return jsToAppWeekday(new Date(Date.UTC(year, month - 1, day)).getUTCDay());
};

// Check if a date falls within any pause range.
export const isPaused = (date, pauses) => {
  if (!pauses || pauses.length === 0) return false;
  const timestamp = startOfDay(date).getTime();
  return pauses.some((pause) => {
    const from = startOfDay(typeof pause.fromDate === 'string' ? parseISO(pause.fromDate) : pause.fromDate);
    const to = startOfDay(typeof pause.toDate === 'string' ? parseISO(pause.toDate) : pause.toDate);
    return timestamp >= from.getTime() && timestamp <= to.getTime();
  });
};

const getCutoffForDate = (targetDate) => {
  const { year, month, day } = getISTDateParts(targetDate);
  // 10:00 PM IST is 4:30 PM UTC on the previous calendar day.
  return new Date(Date.UTC(year, month - 1, day - 1, 16, 30, 0));
};

// A day can be edited only before 10 PM IST on the prior calendar day.
export const canEditDay = (targetDate, now = new Date()) =>
  new Date(now).getTime() < getCutoffForDate(targetDate).getTime();

// Get time remaining until the IST cutoff for a target date (in ms).
export const getTimeUntilCutoff = (targetDate) =>
  getCutoffForDate(targetDate).getTime() - Date.now();

// Check whether two inclusive pause ranges overlap.
export const pausesOverlap = (from1, to1, from2, to2) => {
  const a = startOfDay(typeof from1 === 'string' ? parseISO(from1) : from1).getTime();
  const b = startOfDay(typeof to1 === 'string' ? parseISO(to1) : to1).getTime();
  const c = startOfDay(typeof from2 === 'string' ? parseISO(from2) : from2).getTime();
  const d = startOfDay(typeof to2 === 'string' ? parseISO(to2) : to2).getTime();
  return !(c > b || a > d);
};

export { isBefore, isAfter };
