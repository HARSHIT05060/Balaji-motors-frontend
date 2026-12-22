'use client';
import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { formatINR } from '@/utils/format';

export default function EMICalculator({ initialPrice = 115000, defaults = {} }) {
  const rateDefault = defaults.interestRate ?? 9.5;
  const tenures = defaults.tenureMonths?.length ? defaults.tenureMonths : [12, 24, 36, 48];
  const minDownPct = defaults.minDownPaymentPercent ?? 10;

  const [price, setPrice] = useState(Number(initialPrice) || 100000);
  const [downPayment, setDownPayment] = useState(Math.round((Number(initialPrice) || 100000) * (minDownPct / 100)));
  const [rate, setRate] = useState(rateDefault);
  const [months, setMonths] = useState(defaults.defaultTenure || tenures[Math.min(2, tenures.length - 1)]);

  const result = useMemo(() => {
    const loanAmount = Math.max(0, Number(price) - Number(downPayment));
    const monthlyRate = Number(rate) / 12 / 100;
    const n = Number(months) || 12;
    let emi = 0;
    if (monthlyRate === 0) {
      emi = loanAmount / n;
    } else {
      const factor = Math.pow(1 + monthlyRate, n);
      emi = (loanAmount * monthlyRate * factor) / (factor - 1);
    }
    const totalPayment = emi * n;
    const totalInterest = Math.max(0, totalPayment - loanAmount);
    return { loanAmount, emi, totalInterest, totalPayment };
  }, [price, downPayment, rate, months]);

  return (
    <div className="rounded-[28px] bg-white border border-[#101719]/10 p-6 sm:p-8 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-11 h-11 rounded-2xl bg-[#101719] text-[#F5A900] flex items-center justify-center">
          <Calculator className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-serif-display text-2xl">Indicative EMI Calculator</h3>
          <p className="text-xs text-[#5C6661]">Plan your monthly budget estimate</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-[#49544F] uppercase tracking-wider">Vehicle Price</span>
              <span className="text-[#101719]">{formatINR(price)}</span>
            </div>
            <input
              type="range"
              min={30000}
              max={500000}
              step={1000}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full accent-[#087B45]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-[#49544F] uppercase tracking-wider">Down Payment</span>
              <span className="text-[#101719]">{formatINR(downPayment)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.round(price * 0.85)}
              step={1000}
              value={Math.min(downPayment, Math.round(price * 0.85))}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              className="w-full accent-[#087B45]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Interest Rate (% p.a.)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="30"
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Loan Duration</label>
              <div className="flex flex-wrap gap-2">
                {tenures.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setMonths(t)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                      months === t
                        ? 'bg-[#101719] text-[#F5A900] border-[#101719]'
                        : 'bg-[#F4F1E9] text-[#101719] border-[#101719]/15 hover:border-[#101719]/40'
                    }`}
                  >
                    {t}m
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#101719] text-white p-6 flex flex-col justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#F5A900] font-label font-semibold mb-1">
              Estimated Monthly EMI
            </p>
            <p className="font-serif-display text-4xl sm:text-5xl font-medium mb-5">
              {formatINR(Math.round(result.emi))}
              <span className="text-base font-sans text-white/60"> /mo</span>
            </p>
            <div className="space-y-2.5 text-sm border-t border-white/15 pt-4">
              <div className="flex justify-between">
                <span className="text-white/65">Loan Amount</span>
                <span className="font-medium">{formatINR(Math.round(result.loanAmount))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/65">Total Interest</span>
                <span className="font-medium">{formatINR(Math.round(result.totalInterest))}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10">
                <span className="text-white/80 font-medium">Total Repayment</span>
                <span className="font-semibold text-[#F5A900]">{formatINR(Math.round(result.totalPayment))}</span>
              </div>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-white/55 mt-5">
            {defaults.disclaimer || 'Indicative calculation only. Actual interest rates and financing terms depend on the finance provider and customer eligibility.'}
          </p>
        </div>
      </div>
    </div>
  );
}
