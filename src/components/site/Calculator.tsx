'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const fmt = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

function Slider({ id, label, value, min, max, step, onChange, display }: {
  id: string; label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; display: (v: number) => string;
}) {
  return (
    <div className="field">
      <div className="field-top">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{display(value)}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

export default function Calculator() {
  const [providers, setProviders] = useState(4);
  const [monthly, setMonthly] = useState(60000);
  const [denial, setDenial] = useState(12);

  const r = useMemo(() => {
    const total = monthly * providers;
    // Assumptions: denial rate brought to ~4%, 65% of avoidable denials historically go unrecovered,
    // plus ~3% of charges recovered from timely-filing write-offs and underpayments.
    const recoveredDenials = (Math.max(0, denial - 4) / 100) * total * 0.65;
    const fewerWriteOffs = total * 0.03;
    const monthlyGain = recoveredDenials + fewerWriteOffs;
    return { monthlyGain, annual: monthlyGain * 12, recoveredDenials, fewerWriteOffs };
  }, [providers, monthly, denial]);

  return (
    <div className="calc">
      <div className="calc-form">
        <span className="eyebrow">Revenue estimator</span>
        <h2 style={{ fontSize: '1.9rem' }}>What could better billing be worth?</h2>
        <p className="muted" style={{ marginBottom: 32 }}>Adjust the sliders to see an estimate based on typical results.</p>
        <Slider id="prov" label="Number of providers" value={providers} min={1} max={50} step={1} onChange={setProviders} display={(v) => String(v)} />
        <Slider id="coll" label="Monthly charges per provider" value={monthly} min={10000} max={250000} step={5000} onChange={setMonthly} display={fmt} />
        <Slider id="den" label="Current denial rate" value={denial} min={4} max={30} step={1} onChange={setDenial} display={(v) => `${v}%`} />
      </div>
      <div className="calc-result" aria-live="polite">
        <h3>Estimated additional annual revenue</h3>
        <div className="calc-big">{fmt(r.annual)}</div>
        <div className="calc-lines">
          <div><span>Recovered from denials / mo</span><b>{fmt(r.recoveredDenials)}</b></div>
          <div><span>Fewer write-offs / mo</span><b>{fmt(r.fewerWriteOffs)}</b></div>
          <div><span>Total monthly uplift</span><b>{fmt(r.monthlyGain)}</b></div>
        </div>
        <Link href="/contact?type=audit" className="btn btn-primary btn-lg">Get my exact numbers <ArrowRight /></Link>
        <small className="note">Illustrative estimate only. Your free audit gives a precise figure based on your own data.</small>
      </div>
    </div>
  );
}
