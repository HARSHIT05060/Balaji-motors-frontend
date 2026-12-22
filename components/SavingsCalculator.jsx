'use client';
import { useMemo, useState } from 'react';
import { Leaf } from 'lucide-react';
import { formatINR } from '@/utils/format';

const num = (s) => {
  const nums = String(s || '').match(/\d+(\.\d+)?/g)?.map(Number) || [];
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
};

function Field({ label, value, set, step = 1, min = 0, suffix }) {
  return (
    <label className="block">
      <span className="admin-label">{label}</span>
      <span className="relative block">
        <input type="number" inputMode="decimal" min={min} step={step} value={value} onChange={(e) => set(Math.max(min, Number(e.target.value) || 0))} className="admin-input pr-14" />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#5E6466]">{suffix}</span>
      </span>
    </label>
  );
}

/**
 * Running-cost comparison against a petrol two-wheeler. Every input is the visitor's
 * to change; the EV's energy use is estimated from the selected build's battery
 * (voltage × capacity) and the midpoint of its claimed range — not a published figure.
 */
export default function SavingsCalculator({ voltage, capacity, range, modelName = 'this model' }) {
  const kwhPerKm = useMemo(() => {
    const v = num(voltage); const ah = num(capacity); const km = num(range);
    if (!v || !ah || !km) return 0.035;
    return ((v * ah) / 1000 / km) * 1.15; // +15% charging losses
  }, [voltage, capacity, range]);

  const [daily, setDaily] = useState(30);
  const [petrol, setPetrol] = useState(105);
  const [mileage, setMileage] = useState(45);
  const [tariff, setTariff] = useState(8);

  const r = useMemo(() => {
    const km = daily * 365;
    const petrolCost = (km / Math.max(1, mileage)) * petrol;
    const evCost = km * kwhPerKm * tariff;
    return { km, petrolCost, evCost, save: petrolCost - evCost, perKm: kwhPerKm * tariff };
  }, [daily, petrol, mileage, tariff, kwhPerKm]);


  return (
    <div className="rounded-[28px] bg-white border border-[#101719]/[0.08] p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-6">
        <span className="w-11 h-11 rounded-2xl bg-[#087B45] text-white flex items-center justify-center"><Leaf className="w-5 h-5" /></span>
        <div>
          <h3 className="display-wide text-xl">Running-cost calculator</h3>
          <p className="text-xs text-[#5E6466]">Your riding vs. a petrol scooter — change any value</p>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 grid grid-cols-2 gap-4 content-start">
          <Field label="Daily distance" value={daily} set={setDaily} suffix="km" />
          <Field label="Electricity tariff" value={tariff} set={setTariff} step={0.5} suffix="₹/kWh" />
          <Field label="Petrol price" value={petrol} set={setPetrol} step={0.5} suffix="₹/L" />
          <Field label="Petrol scooter mileage" value={mileage} set={setMileage} min={1} suffix="km/L" />
        </div>
        <div className="lg:col-span-5 rounded-2xl bg-[#101719] text-white p-6 flex flex-col justify-between">
          <div>
            <p className="font-label text-[11px] uppercase tracking-[0.18em] text-[#F5A900]">Estimated yearly saving</p>
            <p className="display-x text-4xl sm:text-5xl mt-1">{formatINR(Math.max(0, Math.round(r.save / 100) * 100))}</p>
            <dl className="mt-5 space-y-2 text-sm border-t border-white/10 pt-4">
              <div className="flex justify-between"><dt className="text-white/60">Petrol, per year</dt><dd>{formatINR(Math.round(r.petrolCost))}</dd></div>
              <div className="flex justify-between"><dt className="text-white/60">Electricity, per year</dt><dd>{formatINR(Math.round(r.evCost))}</dd></div>
              <div className="flex justify-between"><dt className="text-white/60">EV cost per km</dt><dd>₹{r.perKm.toFixed(2)}</dd></div>
            </dl>
          </div>
          <p className="text-[11px] text-white/45 leading-relaxed mt-5">
            Estimate only. Energy use for {modelName} is worked out from its battery size and claimed range, plus 15% for charging losses. Excludes maintenance, insurance and battery replacement.
          </p>
        </div>
      </div>
    </div>
  );
}
