'use client';

import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Cpu,
  MapPin,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';

interface AgentTrace {
  regionName: string;
  erPressure: string;
  clinicGapScore: number;
  priorityScore: number;
  scheduledSlot: string;
  triageStatus: 'MOBILE_CLINIC_DISPATCH' | 'URGENT_ER_REDIRECT' | 'TELEHEALTH_PLUS_MOBILE';
  coordinatorNotes: string;
  orchestratorPlan: string;
  reviserVerdict: string;
  usedLiveLLM: boolean;
}

interface DispatchRecord {
  id: string;
  created_at: string;
  postal_code: string;
  region_name: string;
  demographic: string;
  time_window: string;
  need_description: string;
  priority_score: number;
  scheduled_slot: string;
  triage_status: string;
}

const PRESETS = [
  {
    label: 'Northern ON - Seniors Weekend',
    postalCode: 'P3A 1C4',
    demographic: 'Seniors & Rural Families',
    timeWindow: 'Weekend (Sat-Sun)',
    needDescription: 'Blood pressure check, prescription renewal, mild cough',
  },
  {
    label: 'Toronto - Student After-Hours',
    postalCode: 'M5V 2T6',
    demographic: 'Students & Young Adults',
    timeWindow: 'After-Hours (6 PM - 11 PM)',
    needDescription: 'High fever, sore throat, earache (no walk-in clinics open)',
  },
  {
    label: 'USA - Rural TX Weekend',
    postalCode: '78040',
    demographic: 'Seniors & Rural Families',
    timeWindow: 'Weekend (Sat-Sun)',
    needDescription: 'Diabetes checkup, blood pressure refill, minor wound care',
  },
  {
    label: 'Safety Test - Red-Flag ER Redirect',
    postalCode: 'B3H 4R2',
    demographic: 'General Community',
    timeWindow: 'After-Hours (6 PM - 11 PM)',
    needDescription: 'Sudden chest pain and shortness of breath',
  },
];

export default function Home() {
  const [postalCode, setPostalCode] = useState('M5V 2T6');
  const [demographic, setDemographic] = useState('Students & Young Adults');
  const [timeWindow, setTimeWindow] = useState('After-Hours (6 PM – 11 PM)');
  const [needDescription, setNeedDescription] = useState(
    'Fever, sore throat, and minor ankle sprain after campus hours'
  );
  const [loading, setLoading] = useState(false);
  const [trace, setTrace] = useState<AgentTrace | null>(null);
  const [records, setRecords] = useState<DispatchRecord[]>([]);
  const [dbSource, setDbSource] = useState<'supabase' | 'memory'>('memory');

  async function fetchRecords() {
    try {
      const res = await fetch('/api/dispatch');
      const data = await res.json();
      if (data.records) setRecords(data.records);
      if (data.source) setDbSource(data.source);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    fetchRecords();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postalCode,
          demographic,
          timeWindow,
          needDescription,
        }),
      });
      const data = await res.json();
      if (data.trace) setTrace(data.trace);
      await fetchRecords();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                CareRoute Canada
              </h1>
              <p className="text-xs text-slate-400">
                Multi-Agent Mobile Clinic Scheduler &amp; ER Offloading
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 font-medium text-emerald-300 ring-1 ring-emerald-500/30">
              DB: {dbSource === 'supabase' ? 'Supabase Connected' : 'Demo Store'}
            </span>
            <div className="hidden items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-1.5 sm:flex">
              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=56x56&data=https://careroute-4eos.onrender.com"
                alt="QR code to open CareRoute"
                width={38}
                height={38}
                className="rounded bg-white p-0.5"
              />
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-slate-300">
                  Scan or Share
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText('https://careroute-4eos.onrender.com')}
                    className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-200 hover:bg-slate-700"
                  >
                    Copy Link
                  </button>
                  <a
                    href="https://www.linkedin.com/sharing/share-offsite/?url=https://careroute-4eos.onrender.com"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded bg-sky-600/30 px-1.5 py-0.5 text-[10px] text-sky-300 hover:bg-sky-600/50"
                  >
                    LinkedIn
                  </a>
                  <a
                    href="https://twitter.com/intent/tweet?text=Check%20out%20CareRoute%20AI%20Mobile%20Clinic%20Scheduler&url=https://careroute-4eos.onrender.com"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-200 hover:bg-slate-700"
                  >
                    X
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* Top Grid: Intake + 3-Agent Trace */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Intake Form */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <MapPin className="h-4 w-4 text-emerald-400" />
                Request Mobile Clinic Stop
              </h2>
            </div>

            {/* Quick Presets */}
            <div className="mb-5">
              <p className="mb-2 text-xs font-medium text-slate-400">
                Quick Canadian Scenarios:
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setPostalCode(p.postalCode);
                      setDemographic(p.demographic);
                      setTimeWindow(p.timeWindow);
                      setNeedDescription(p.needDescription);
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Canadian Postal Code
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="e.g. M5V 2T6"
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm uppercase text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Demographic Group
                  </label>
                  <select
                    value={demographic}
                    onChange={(e) => setDemographic(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option>Students &amp; Young Adults</option>
                    <option>Seniors &amp; Rural Families</option>
                    <option>Newcomers &amp; Low-Income</option>
                    <option>General Community</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Time Window
                  </label>
                  <select
                    value={timeWindow}
                    onChange={(e) => setTimeWindow(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option>After-Hours (6 PM – 11 PM)</option>
                    <option>Weekend (Sat–Sun)</option>
                    <option>Weekday Daytime</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Health Need / Minor Emergency
                </label>
                <textarea
                  rows={3}
                  value={needDescription}
                  onChange={(e) => setNeedDescription(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {loading ? 'Scheduling Mobile Clinic...' : 'Schedule Mobile Clinic'}
              </button>
            </form>
          </section>

          {/* Right: 3-Agent Pipeline Output */}
          <section className="space-y-4 lg:col-span-7">
            {!trace ? (
              <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-8 text-center">
                <Cpu className="mb-3 h-10 w-10 text-slate-600" />
                <h3 className="text-base font-semibold text-slate-300">
                  3-Agent Dispatch Pipeline Ready
                </h3>
                <p className="mt-1 max-w-md text-sm text-slate-500">
                  Enter a Canadian postal code and need on the left to watch the{' '}
                  <strong className="text-slate-300">Coordinator</strong>,{' '}
                  <strong className="text-slate-300">Orchestrator</strong>, and{' '}
                  <strong className="text-slate-300">Reviser</strong> schedule a mobile clinic stop.
                </p>
              </div>
            ) : (
              <>
                {/* Summary Banner */}
                <div
                  className={`rounded-2xl border p-5 ${
                    trace.triageStatus === 'URGENT_ER_REDIRECT'
                      ? 'border-rose-500/40 bg-rose-950/30'
                      : 'border-emerald-500/30 bg-emerald-950/20'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {trace.triageStatus === 'URGENT_ER_REDIRECT' ? (
                        <AlertTriangle className="h-5 w-5 text-rose-400" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      )}
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                          {trace.regionName} • {trace.erPressure}
                        </p>
                        <h3 className="text-base font-bold text-white">
                          {trace.scheduledSlot}
                        </h3>
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-950/70 px-3.5 py-2 text-right">
                      <p className="text-[11px] text-slate-400">Priority Score</p>
                      <p className="text-lg font-bold text-emerald-400">
                        {trace.priorityScore}/100
                      </p>
                    </div>
                  </div>
                </div>

                {/* Agent 1: Coordinator */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
                    <Activity className="h-4 w-4" />
                    1. Coordinator Agent (Postal Code &amp; Gap Analysis)
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">
                    {trace.coordinatorNotes}
                  </p>
                </div>

                {/* Agent 2: Orchestrator */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
                    <CalendarClock className="h-4 w-4" />
                    2. Orchestrator Agent (Mobile Unit &amp; Schedule)
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">
                    {trace.orchestratorPlan}
                  </p>
                </div>

                {/* Agent 3: Reviser */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    <ShieldCheck className="h-4 w-4" />
                    3. Reviser Agent (Clinical Safety &amp; Equity Audit)
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">
                    {trace.reviserVerdict}
                  </p>
                </div>
              </>
            )}
          </section>
        </div>

        {/* Bottom: Community Dispatch Board */}
        <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="mb-4 text-base font-semibold text-white">
            Scheduled Mobile Clinic Stops (Canada)
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {records.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-bold text-white">
                    {rec.postal_code}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      rec.triage_status === 'URGENT_ER_REDIRECT'
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    Priority {rec.priority_score}
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-300">{rec.region_name}</p>
                <p className="mt-1 text-xs text-emerald-400">{rec.scheduled_slot}</p>
                <p className="mt-2 line-clamp-2 text-xs text-slate-400">
                  {rec.need_description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
