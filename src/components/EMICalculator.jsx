import { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '../data/config';

function fmt(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
function fmtLabel(v) {
  if (v >= 10000000) return '₹' + (v / 10000000).toFixed(2) + ' Cr';
  if (v >= 100000)   return '₹' + (v / 100000).toFixed(2) + ' L';
  return '₹' + v.toLocaleString('en-IN');
}

function calcEMI(P, annualRate, tenureYears) {
  const r = (annualRate / 12) / 100;
  const n = tenureYears * 12;
  if (r === 0) return { emi: P / n, total: P, interest: 0 };
  const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const total = emi * n;
  return { emi, total, interest: total - P };
}

function yearBreakdown(P, annualRate, tenureYears) {
  const r = (annualRate / 12) / 100;
  const n = tenureYears * 12;
  const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  let balance = P;
  const rows = [];
  for (let yr = 1; yr <= tenureYears; yr++) {
    let principalThisYear = 0;
    for (let m = 0; m < 12; m++) {
      const intPaid = balance * r;
      const prinPaid = emi - intPaid;
      principalThisYear += prinPaid;
      balance -= prinPaid;
      if (balance < 0) balance = 0;
    }
    rows.push({ yr, principalThisYear, balance: Math.max(balance, 0) });
    if (balance <= 0) break;
  }
  return rows;
}

export default function EMICalculator() {
  const [tab, setTab] = useState('emi');
  const [amount, setAmount] = useState(6000000);
  const [rate, setRate] = useState(8.5);
  const [tenure, setTenure] = useState(20);
  const [propVal, setPropVal] = useState(5000000);

  const { emi, total, interest } = calcEMI(amount, rate, tenure);
  const principalPct = Math.round((amount / total) * 100);
  const interestPct = 100 - principalPct;
  const breakdown = yearBreakdown(amount, rate, tenure);

  const stampDuty = propVal * 0.07;
  const regFee = propVal * 0.02;
  const legalFee = 20000;
  const totalCharges = stampDuty + regFee + legalFee;
  const grandTotal = propVal + totalCharges;

  const emiWaMsg = `Hi, I calculated a monthly EMI of ${fmt(emi)} for a loan of ${fmtLabel(amount)} at ${rate}% for ${tenure} years. Can you help with home loan options?`;
  const stampWaMsg = `Hi, for a property value of ${fmtLabel(propVal)} in Chennai, estimated charges are ${fmt(totalCharges)}. Can you advise on registration formalities?`;

  return (
    <section id="emi-calculator" className="py-16 sm:py-20 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto scroll-mt-24">
      <div className="bg-white rounded-2xl sm:rounded-[3rem] p-5 sm:p-8 md:p-14 shadow-lg border border-stone-200">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-stone-100">
          <div>
            <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-1">Financial Planning Tools</span>
            <h2 className="text-2xl md:text-4xl font-serif-display text-stone-900">Property Cost Calculators</h2>
          </div>
          <div className="inline-flex p-1.5 bg-stone-100 rounded-2xl border border-stone-200 text-xs font-semibold">
            {['emi','stamp'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                      className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${tab === t ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-600 hover:text-stone-900'}`}>
                {t === 'emi' ? '🧮 Home Loan EMI' : '📄 TN Stamp Duty'}
              </button>
            ))}
          </div>
        </div>

        {/* EMI Pane */}
        {tab === 'emi' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h3 className="text-xl font-serif-display text-stone-900 mb-1">Monthly Home Loan EMI Calculator</h3>
                <p className="text-xs text-stone-500">Standard reducing-balance formula — matches SBI, HDFC and LIC Housing calculations.</p>
              </div>

              {[
                { label:'Loan Amount', min:100000, max:100000000, step:100000, value:amount, setter:setAmount, display: fmtLabel(amount), unit:'₹', inputWidth:'w-28' },
                { label:'Interest Rate (% p.a.)', min:5, max:20, step:0.05, value:rate, setter:v => setRate(parseFloat(v)), display: rate.toFixed(2)+'%', unit:'', inputWidth:'w-20' },
                { label:'Loan Tenure', min:1, max:30, step:1, value:tenure, setter:v => setTenure(parseInt(v)), display: tenure+' Yrs', unit:'', inputWidth:'w-16' },
              ].map(({ label, min, max, step, value, setter, display }) => (
                <div key={label} className="space-y-2 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                  <div className="flex flex-wrap justify-between items-center gap-2 text-xs mb-1">
                    <span className="font-bold text-stone-700 uppercase tracking-wide">{label}</span>
                    <span className="text-sm font-bold text-amber-700">{display}</span>
                  </div>
                  <input type="range" min={min} max={max} step={step} value={value}
                         onChange={e => setter(e.target.value)}
                         className="w-full cursor-pointer" />
                </div>
              ))}
            </div>

            {/* Results */}
            <div className="lg:col-span-5 bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col gap-5 border border-stone-800">
              <div>
                <div className="text-xs uppercase tracking-wider text-amber-400 font-bold mb-1">Monthly EMI</div>
                <div className="text-4xl md:text-5xl font-bold font-serif-display text-white">{fmt(emi)}</div>
                <div className="text-xs text-stone-400 mt-1">Reducing balance method (standard bank formula)</div>
              </div>
              <div className="space-y-3 border-y border-stone-800 py-4 text-xs">
                <div className="flex justify-between"><span className="text-stone-400">Principal Loan:</span><span className="font-bold text-white">{fmt(amount)}</span></div>
                <div className="flex justify-between"><span className="text-stone-400">Total Interest:</span><span className="font-bold text-amber-300">{fmt(interest)}</span></div>
                <div className="flex justify-between border-t border-stone-700 pt-2"><span className="text-stone-300 font-semibold">Total Payable:</span><span className="font-bold text-white">{fmt(total)}</span></div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] text-stone-400 mb-1.5">
                  <span>Principal ({principalPct}%)</span><span>Interest ({interestPct}%)</span>
                </div>
                <div className="h-3 w-full bg-stone-700 rounded-full overflow-hidden flex">
                  <div className="bg-emerald-400 h-full transition-all duration-500" style={{ width: principalPct+'%' }}></div>
                  <div className="bg-amber-500 h-full transition-all duration-500" style={{ width: interestPct+'%' }}></div>
                </div>
                <div className="flex justify-between text-[10px] mt-1"><span className="text-emerald-400">■ Principal</span><span className="text-amber-400">■ Interest</span></div>
              </div>
              {/* Year breakdown */}
              <div className="bg-stone-800 rounded-2xl p-3 text-xs">
                <div className="text-stone-400 font-bold uppercase tracking-wide mb-2">Year-wise Summary</div>
                <div className="grid grid-cols-3 text-stone-400 text-[10px] font-bold border-b border-stone-700 pb-1 mb-1">
                  <span>Year</span><span className="text-right">Principal Paid</span><span className="text-right">Balance</span>
                </div>
                <div className="max-h-40 overflow-y-auto no-scrollbar space-y-0.5">
                  {breakdown.map(r => (
                    <div key={r.yr} className="grid grid-cols-3 text-[10px] py-0.5 border-b border-stone-700/40">
                      <span className="text-stone-400">Year {r.yr}</span>
                      <span className="text-right text-emerald-300">{fmtLabel(r.principalThisYear)}</span>
                      <span className="text-right text-amber-200">{fmtLabel(r.balance)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <a href={getWhatsAppUrl(emiWaMsg)} target="_blank" rel="noopener noreferrer"
                 className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-emerald-600 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow">
                <MessageCircle className="w-4 h-4" />
                Discuss Loan Options on WhatsApp
              </a>
            </div>
          </div>
        )}

        {/* Stamp Duty Pane */}
        {tab === 'stamp' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h3 className="text-xl font-serif-display text-stone-900 mb-1">Tamil Nadu Stamp Duty & Registration Estimator</h3>
                <p className="text-xs text-stone-500">Statutory rates: 7% Stamp Duty + 2% Registration + ₹20,000 estimated legal fees (advocate title search).</p>
              </div>
              <div className="space-y-2 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <div className="flex flex-wrap justify-between items-center gap-2 text-xs mb-1">
                  <span className="font-bold text-stone-700 uppercase tracking-wide">Property Value</span>
                  <span className="text-sm font-bold text-amber-700">{fmtLabel(propVal)}</span>
                </div>
                <input type="range" min={500000} max={100000000} step={100000} value={propVal}
                       onChange={e => setPropVal(Number(e.target.value))} className="w-full cursor-pointer" />
                <div className="flex justify-between text-[11px] text-stone-400">
                  <span>₹5 L</span><span>₹50 L</span><span>₹1 Cr</span><span>₹10 Cr</span>
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs space-y-2">
                <div className="font-bold text-amber-900 uppercase tracking-wide mb-2">Tamil Nadu Statutory Rates</div>
                <div className="flex justify-between"><span className="text-stone-600">Stamp Duty (7%)</span><span className="font-bold text-stone-900">{fmt(stampDuty)}</span></div>
                <div className="flex justify-between"><span className="text-stone-600">Registration Fee (2%)</span><span className="font-bold text-stone-900">{fmt(regFee)}</span></div>
                <div className="flex justify-between"><span className="text-stone-600">Legal / Title Search (est.)</span><span className="font-bold text-stone-900">{fmt(legalFee)}</span></div>
                <div className="flex justify-between border-t border-amber-300 pt-2"><span className="font-bold text-amber-900">Total Statutory Charges</span><span className="font-bold text-amber-900">{fmt(totalCharges)}</span></div>
              </div>
            </div>
            <div className="lg:col-span-5 bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col gap-5 border border-stone-800">
              <div>
                <div className="text-xs uppercase tracking-wider text-amber-400 font-bold mb-1">Total Acquisition Cost</div>
                <div className="text-4xl md:text-5xl font-bold font-serif-display text-white">{fmt(grandTotal)}</div>
                <div className="text-xs text-stone-400 mt-1">Property value + all statutory charges</div>
              </div>
              <div className="space-y-3 border-y border-stone-800 py-4 text-xs">
                <div className="flex justify-between"><span className="text-stone-400">Property Value:</span><span className="font-bold text-white">{fmt(propVal)}</span></div>
                <div className="flex justify-between"><span className="text-stone-400">Stamp Duty (7%):</span><span className="font-bold text-amber-300">{fmt(stampDuty)}</span></div>
                <div className="flex justify-between"><span className="text-stone-400">Registration (2%):</span><span className="font-bold text-amber-300">{fmt(regFee)}</span></div>
                <div className="flex justify-between"><span className="text-stone-400">Legal Fees (est.):</span><span className="font-bold text-amber-300">{fmt(legalFee)}</span></div>
                <div className="flex justify-between border-t border-stone-700 pt-2"><span className="font-semibold text-stone-200">Grand Total:</span><span className="font-bold text-white">{fmt(grandTotal)}</span></div>
              </div>
              <a href={getWhatsAppUrl(stampWaMsg)} target="_blank" rel="noopener noreferrer"
                 className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-emerald-600 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow">
                <MessageCircle className="w-4 h-4" />
                Consult Registration on WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
