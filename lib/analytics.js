import { addDays, format, getWeekdayForDate, isPaused, startOfDay } from '@/lib/dates';

export function buildSevenDayForecast(subscriptions, deliveries, today = new Date()) {
  const deliveryMap = new Map(
    deliveries.map((delivery) => [`${delivery.subscriptionId}:${format(delivery.date, 'yyyy-MM-dd')}`, delivery])
  );

  return Array.from({ length: 7 }, (_, offset) => {
    const date = addDays(startOfDay(today), offset);
    const dateKey = format(date, 'yyyy-MM-dd');
    const entry = { date: dateKey, totalLitres: 0, varieties: {}, areas: {} };

    for (const subscription of subscriptions) {
      const existing = deliveryMap.get(`${subscription.id}:${dateKey}`);
      if (existing && ['PAUSED', 'SKIPPED', 'OFF', 'MISSED', 'FAILED'].includes(existing.status)) continue;
      if (!existing && isPaused(date, subscription.pauses)) continue;

      const planDay = subscription.days.find((item) => item.weekday === getWeekdayForDate(date));
      const litres = existing ? existing.litres : planDay?.litres ?? 0;
      if (litres <= 0) continue;

      const variety = subscription.product.name;
      const area = subscription.user.area || 'Unspecified area';
      entry.totalLitres = roundTwo(entry.totalLitres + litres);
      entry.varieties[variety] = roundTwo((entry.varieties[variety] || 0) + litres);
      entry.areas[area] = roundTwo((entry.areas[area] || 0) + litres);
    }

    return entry;
  });
}

export function totalAmount(records) {
  return roundTwo(records.reduce((total, record) => total + record.amount, 0));
}

export function roundTwo(value) {
  return Math.round(value * 100) / 100;
}
