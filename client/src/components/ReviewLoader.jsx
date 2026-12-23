import React, { useEffect, useState } from 'react';
import { ShieldCheck, SearchCheck, CheckCircle2, Sparkles, FileCheck2 } from 'lucide-react';

const STEPS = [
  { icon: ShieldCheck, label: 'Masking sensitive details (emails, phones, PAN, Aadhaar, UPI)...' },
  { icon: Sparkles, label: 'Extracting confirmed facts, vague wording & missing decisions...' },
  { icon: SearchCheck, label: 'Verifying every Confirmed quote character-by-character in server code...' },
  { icon: FileCheck2, label: 'Assembling zero-assumption brief & live readiness score...' }
];

export default function ReviewLoader({ active }) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!active) {
      setStepIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 1150);
    return () => clearInterval(timer);
  }, [active]);

  if (!active) return null;

  return (
    <div className="review-overlay" role="status" aria-live="polite">
      <div className="review-modal">
        <div className="review-orb">
          <div className="review-ring" />
          <div className="review-ring review-ring-2" />
          <Sparkles size={24} color="var(--accent)" />
        </div>
        <div className="card-kicker" style={{ textAlign: 'center' }}>Verifying Client Request</div>
        <h3 style={{ fontSize: 24, textAlign: 'center', marginBottom: 14 }}>
          Checking every word—no guessing
        </h3>

        <div className="review-steps">
          {STEPS.map((st, idx) => {
            const Icon = idx < stepIdx ? CheckCircle2 : st.icon;
            const state = idx < stepIdx ? 'done' : idx === stepIdx ? 'current' : 'pending';
            return (
              <div key={st.label} className={`review-step ${state}`}>
                <Icon size={16} />
                <span>{st.label}</span>
              </div>
            );
          })}
        </div>

        <div className="review-scanbar">
          <div />
        </div>
      </div>
    </div>
  );
}
