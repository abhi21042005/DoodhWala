'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { calculateMilkRequirement, estimateMilkCost } from '@/lib/milk-calculator';

const DEFAULTS = { adults: 2, children: 1, teaCups: 2, coffeeCups: 1, cookingLitres: 0.25, weekendExtraLitres: 0.5 };

export default function MilkCalculator({ products }) {
  const [household, setHousehold] = useState(DEFAULTS);
  const [productId, setProductId] = useState(products[0]?.id || '');
  const selectedProduct = products.find((product) => product.id === productId) || products[0];
  const estimate = useMemo(() => calculateMilkRequirement(household), [household]);
  const monthlyCost = selectedProduct ? estimateMilkCost(estimate.monthlyLitres, selectedProduct.pricePerLitre) : null;

  function update(name, value) {
    setHousehold((current) => ({ ...current, [name]: value }));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
      <form className="dw-workspace-panel grid gap-4 p-5 sm:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
        <NumberField label="Adults" value={household.adults} onChange={(value) => update('adults', value)} max={20} />
        <NumberField label="Children" value={household.children} onChange={(value) => update('children', value)} max={20} />
        <NumberField label="Tea cups per day" value={household.teaCups} onChange={(value) => update('teaCups', value)} max={40} />
        <NumberField label="Coffee cups per day" value={household.coffeeCups} onChange={(value) => update('coffeeCups', value)} max={40} />
        <NumberField label="Cooking milk per weekday (L)" value={household.cookingLitres} onChange={(value) => update('cookingLitres', value)} max={10} step="0.05" />
        <NumberField label="Extra milk per weekend day (L)" value={household.weekendExtraLitres} onChange={(value) => update('weekendExtraLitres', value)} max={10} step="0.05" />
        <label className="dw-field sm:col-span-2">Price estimate uses<select className="dw-input" value={productId} onChange={(event) => setProductId(event.target.value)}>{products.map((product) => <option key={product.id} value={product.id}>{product.name} · ₹{product.pricePerLitre}/L</option>)}</select></label>
        <p className="text-xs leading-6 text-gray-500 sm:col-span-2">Planning aid only—not nutrition or medical advice. The household and drink values use simple assumptions listed beside the estimate. Adjust them to match your actual use.</p>
      </form>

      <aside className="dw-admin-banner flex flex-col justify-between gap-6 rounded-2xl p-5 sm:p-7">
        <div><span className="text-xs font-semibold uppercase tracking-widest">Rule-based estimate</span><p className="mt-3 text-4xl font-serif">{estimate.averageDailyLitres} L<span className="ml-2 text-sm font-sans">average per day</span></p></div>
        <dl className="grid grid-cols-2 gap-3 text-sm"><Metric label="Weekdays" value={`${estimate.weekdayLitres} L/day`} /><Metric label="Weekend" value={`${estimate.weekendLitres} L/day`} /><Metric label="Per week" value={`${estimate.weeklyLitres} L`} /><Metric label="Per 30 days" value={`${estimate.monthlyLitres} L`} /></dl>
        {monthlyCost !== null && <div className="rounded-xl bg-white/10 p-4"><p className="text-xs uppercase tracking-widest">Estimated 30-day cost</p><p className="mt-1 text-3xl font-serif">₹{monthlyCost.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p><p className="mt-1 text-xs opacity-80">{selectedProduct.name} at the current catalog price</p></div>}
        <div><p className="text-xs leading-5 opacity-80">Calculation: {estimate.formula}. Weekend quantity adds {household.weekendExtraLitres} L for each weekend day.</p><Link className="dw-button dw-button-secondary mt-4" href="/dashboard/planner">Review this in the quantity planner</Link></div>
      </aside>
    </div>
  );
}

function NumberField({ label, value, onChange, max, step = '1' }) {
  return <label className="dw-field">{label}<input className="dw-input" type="number" min="0" max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>;
}

function Metric({ label, value }) {
  return <div className="rounded-xl bg-white/10 p-3"><dt className="text-xs opacity-75">{label}</dt><dd className="mt-1 font-semibold">{value}</dd></div>;
}
