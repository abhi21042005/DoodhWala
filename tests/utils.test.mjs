// Unit tests for the application's pure business functions.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  calcDayAmount,
  calcMonthlyEstimate,
  estimateDaysLeft,
} from '../lib/money.js';
import { calculateMilkRequirement, estimateMilkCost } from '../lib/milk-calculator.js';
import { buildSevenDayForecast } from '../lib/analytics.js';
import {
  addDays,
  canEditDay,
  eachDayOfInterval,
  endOfMonth,
  formatDateFull,
  formatMonthParam,
  getWeekdayForDate,
  isPaused,
  parseISO,
  pausesOverlap,
  startOfDay,
  startOfMonth,
} from '../lib/dates.js';

describe('Business rules and pure functions', () => {
  test('calcDayAmount calculates litres x price rounded to 2 decimals', () => {
    assert.equal(calcDayAmount(1.5, 62), 93);
    assert.equal(calcDayAmount(2, 85), 170);
    assert.equal(calcDayAmount(0.5, 62), 31);
    assert.equal(calcDayAmount(0, 85), 0);
    assert.equal(calcDayAmount(0.333, 85), 28.31);
  });

  test('calcMonthlyEstimate calculates the 4.33-week projection', () => {
    const days = Array.from({ length: 7 }, (_, weekday) => ({ weekday, litres: 1 }));
    assert.equal(calcMonthlyEstimate(days, 62), 1879.22);
  });

  test('estimateDaysLeft uses only days with planned deliveries', () => {
    const days = [
      { weekday: 0, litres: 1 },
      { weekday: 1, litres: 0 },
      { weekday: 2, litres: 2 },
    ];
    assert.equal(estimateDaysLeft(620, days, 62), 6);
    assert.equal(estimateDaysLeft(30, days, 62), 0);
    assert.equal(estimateDaysLeft(100, days.map((day) => ({ ...day, litres: 0 })), 62), 0);
  });

  test('pausesOverlap detects intersecting inclusive date ranges', () => {
    assert.equal(pausesOverlap('2026-11-10', '2026-11-15', '2026-11-14', '2026-11-18'), true);
    assert.equal(pausesOverlap('2026-11-10', '2026-11-15', '2026-11-16', '2026-11-20'), false);
    assert.equal(pausesOverlap('2026-11-10', '2026-11-15', '2026-11-10', '2026-11-15'), true);
  });

  test('isPaused includes both ends of each pause range', () => {
    const pauses = [{ fromDate: '2026-11-20', toDate: '2026-11-25' }];
    assert.equal(isPaused('2026-11-22', pauses), true);
    assert.equal(isPaused('2026-11-20', pauses), true);
    assert.equal(isPaused('2026-11-25', pauses), true);
    assert.equal(isPaused('2026-11-19', pauses), false);
    assert.equal(isPaused('2026-11-26', pauses), false);
    assert.equal(isPaused('2026-11-22', []), false);
  });

  test('calendar date helpers use IST consistently on any host timezone', () => {
    const firstOfMonth = parseISO('2026-12-01');
    assert.equal(firstOfMonth.toISOString(), '2026-11-30T18:30:00.000Z');
    assert.equal(startOfDay(new Date('2026-12-01T13:00:00.000Z')).toISOString(), firstOfMonth.toISOString());
    assert.equal(getWeekdayForDate(firstOfMonth), 1); // Tuesday in the app's Monday-first convention.
    assert.equal(formatDateFull(firstOfMonth), '1 Dec 2026');
    assert.equal(formatMonthParam(firstOfMonth), '2026-12');
    assert.equal(addDays(firstOfMonth, 1).toISOString(), '2026-12-01T18:30:00.000Z');

    const monthDays = eachDayOfInterval({
      start: startOfMonth(firstOfMonth),
      end: endOfMonth(firstOfMonth),
    });
    assert.equal(monthDays.length, 31);
    assert.equal(formatDateFull(monthDays[30]), '31 Dec 2026');
  });

  test('canEditDay enforces the exact 10 PM IST cutoff regardless of host timezone', () => {
    const targetDate = '2026-11-20T06:00:00+05:30';
    assert.equal(canEditDay(targetDate, '2026-11-19T21:59:00+05:30'), true);
    assert.equal(canEditDay(targetDate, '2026-11-19T22:00:00+05:30'), false);
    assert.equal(canEditDay(targetDate, '2026-11-19T22:01:00+05:30'), false);
  });

  test('milk requirement calculator shows its transparent daily inputs', () => {
    const estimate = calculateMilkRequirement({ adults: 2, children: 1, teaCups: 2, coffeeCups: 1, cookingLitres: 0.25, weekendExtraLitres: 0.5 });
    assert.equal(estimate.weekdayLitres, 1.06);
    assert.equal(estimate.weekendLitres, 1.56);
    assert.equal(estimate.weeklyLitres, 8.42);
    assert.equal(estimate.monthlyLitres, 36.09);
    assert.equal(estimateMilkCost(estimate.monthlyLitres, 62), 2237.58);
  });

  test('seven-day demand forecast applies pauses and date-specific skips', () => {
    const subscription = {
      id: 'sub-1',
      product: { name: 'Desi Cow Milk' },
      user: { area: 'Mandi Gobindgarh' },
      days: Array.from({ length: 7 }, (_, weekday) => ({ weekday, litres: 1 })),
      pauses: [{ fromDate: new Date('2026-12-09T00:00:00+05:30'), toDate: new Date('2026-12-09T00:00:00+05:30') }],
    };
    const deliveries = [{ subscriptionId: 'sub-1', date: new Date('2026-12-08T00:00:00+05:30'), status: 'SKIPPED', litres: 0 }];
    const forecast = buildSevenDayForecast([subscription], deliveries, new Date('2026-12-07T00:00:00+05:30'));
    assert.equal(forecast.length, 7);
    assert.equal(forecast[0].totalLitres, 1);
    assert.equal(forecast[1].totalLitres, 0);
    assert.equal(forecast[2].totalLitres, 0);
    assert.equal(forecast[3].areas['Mandi Gobindgarh'], 1);
  });
});
