function Metric({ label, value, note }) {
  return <article className="dw-workspace-panel p-4 sm:p-5"><p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{label}</p><p className="mt-2 font-serif text-3xl text-gray-900">{value}</p><p className="mt-1 text-xs text-gray-500">{note}</p></article>;
}

function BarChart({ title, data, valueKey, unit }) {
  const width = 760;
  const height = 250;
  const left = 46;
  const bottom = 48;
  const maxValue = Math.max(1, ...data.map((entry) => entry[valueKey]));
  const plotHeight = height - bottom - 18;
  const plotWidth = width - left - 20;
  const gap = data.length ? plotWidth / data.length : plotWidth;

  return (
    <section className="dw-workspace-panel min-w-0 p-4 sm:p-6" aria-label={title}>
      <h2 className="font-serif text-xl text-gray-900">{title}</h2>
      <div className="mt-3 overflow-x-auto">
        <svg role="img" aria-label={title} viewBox={`0 0 ${width} ${height}`} className="min-w-[540px] w-full">
          <title>{title}</title>
          <line x1={left} y1={plotHeight} x2={width - 16} y2={plotHeight} stroke="currentColor" opacity=".2" />
          {data.map((entry, index) => {
            const barWidth = Math.min(38, gap * .55);
            const barHeight = (entry[valueKey] / maxValue) * (plotHeight - 16);
            const x = left + gap * index + (gap - barWidth) / 2;
            const y = plotHeight - barHeight;
            return <g key={entry.label}><rect x={x} y={y} width={barWidth} height={Math.max(1, barHeight)} rx="6" fill="var(--dw-green-bright)" /><text x={x + barWidth / 2} y={plotHeight + 20} textAnchor="middle" className="dw-chart-label">{entry.label}</text><text x={x + barWidth / 2} y={Math.max(12, y - 5)} textAnchor="middle" className="dw-chart-value">{Number(entry[valueKey].toFixed(1))}{unit}</text></g>;
          })}
        </svg>
      </div>
      <div className="sr-only"><table><caption>{title} data</caption><thead><tr><th>Period</th><th>{unit === ' L' ? 'Litres' : 'Amount'}</th></tr></thead><tbody>{data.map((entry) => <tr key={entry.label}><th>{entry.label}</th><td>{entry[valueKey]}{unit}</td></tr>)}</tbody></table></div>
    </section>
  );
}

export default function AnalyticsOverview({ metrics, revenue, recentDemand, forecast, popularity, areaDemand, lowBalanceCustomers }) {
  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric label="Customers" value={metrics.totalCustomers} note="Registered accounts" />
        <Metric label="Active subscriptions" value={metrics.activeSubscriptions} note={`${metrics.pausedToday} paused for today`} />
        <Metric label="Today’s milk demand" value={`${metrics.todayDemand} L`} note="Calculated from plans, pauses and overrides" />
        <Metric label="Delivered today" value={`${metrics.deliveredToday} L`} note={`${metrics.deliveredCountToday} delivery records marked delivered`} />
        <Metric label="Pending deliveries" value={metrics.pendingCount} note="Scheduled or out for delivery" />
        <Metric label="Missed deliveries" value={metrics.missedCount} note="Missed or failed delivery records" />
        <Metric label="Delivery revenue · 6 mo" value={`₹${metrics.deliveryRevenue}`} note="Delivered records, separate from wallet credits" />
        <Metric label="Wallet recharges · 6 mo" value={`₹${metrics.walletRechargeTotal}`} note="Simulated prepaid credits, not earned revenue" />
        <Metric label="Delivery success · 6 mo" value={`${metrics.deliverySuccessRate}%`} note="Delivered / completed delivery records" />
        <Metric label="Low balance" value={metrics.lowBalanceCount} note="Customer balances below ₹300" />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <BarChart title="Delivery revenue · recent months" data={revenue} valueKey="amount" unit="" />
        <BarChart title="Delivered milk · recent days" data={recentDemand} valueKey="litres" unit=" L" />
      </section>

      <section id="forecast" className="space-y-4 scroll-mt-24">
        <div><span className="dw-eyebrow">Transparent estimate</span><h2 className="font-serif text-3xl text-gray-900">Next seven days</h2><p className="mt-1 max-w-3xl text-sm text-gray-600">Forecast sums active weekly plans by date, applies recorded pauses and date-specific delivery overrides, and excludes skipped, paused, failed and missed records. It is a planning estimate, not a promise of supply.</p></div>
        <BarChart title="Forecast milk requirement" data={forecast.map((entry) => ({ label: entry.date.slice(5), litres: entry.totalLitres }))} valueKey="litres" unit=" L" />
        <div className="grid gap-4 lg:grid-cols-2">
          <DataList title="Forecast by milk variety" rows={popularity} empty="No active subscriptions yet." />
          <DataList title="Today’s forecast by area" rows={areaDemand} empty="No planned deliveries today." />
        </div>
        <section className="dw-workspace-panel p-4"><h3 className="font-semibold text-gray-900">Daily forecast details</h3><div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="p-2">Date</th><th className="p-2">Total</th><th className="p-2">By variety</th><th className="p-2">By area</th></tr></thead><tbody>{forecast.map((day) => <tr key={day.date} className="border-t border-gray-200"><td className="p-2">{day.date}</td><td className="p-2 font-semibold">{day.totalLitres} L</td><td className="p-2">{Object.entries(day.varieties).map(([name, litres]) => `${name}: ${litres} L`).join(' · ') || '—'}</td><td className="p-2">{Object.entries(day.areas).map(([name, litres]) => `${name}: ${litres} L`).join(' · ') || '—'}</td></tr>)}</tbody></table></div></section>
      </section>

      <section className="dw-workspace-panel p-4 sm:p-6"><h2 className="font-serif text-2xl text-gray-900">Customers to review</h2><p className="mt-1 text-sm text-gray-600">Balances under ₹300. The amount is a configurable dashboard signal and does not automatically suspend deliveries.</p>{lowBalanceCustomers.length === 0 ? <p className="mt-4 text-sm text-gray-500">No customers are under the review threshold.</p> : <div className="mt-4 grid gap-2 sm:grid-cols-2">{lowBalanceCustomers.map((customer) => <div className="rounded-xl border border-gray-200 p-3" key={customer.id}><strong className="text-sm text-gray-900">{customer.name}</strong><p className="text-xs text-gray-500">{customer.area || 'Area not set'} · ₹{customer.walletBalance.toFixed(2)}</p></div>)}</div>}</section>
    </div>
  );
}

function DataList({ title, rows, empty }) {
  return <section className="dw-workspace-panel p-4"><h3 className="font-semibold text-gray-900">{title}</h3>{rows.length === 0 ? <p className="mt-3 text-sm text-gray-500">{empty}</p> : <ul className="mt-3 space-y-2">{rows.map((row) => <li className="flex justify-between gap-3 border-b border-gray-200 py-2 text-sm last:border-0" key={row.label}><span className="text-gray-600">{row.label}</span><strong className="text-gray-900">{row.value} L</strong></li>)}</ul>}</section>;
}
