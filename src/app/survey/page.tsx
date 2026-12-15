import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHmac, timingSafeEqual } from 'node:crypto';
import Image from 'next/image';
import type { ReactNode } from 'react';
import Link from 'next/link';
import SurveyExplorer, { type SurveyBuilding } from './SurveyExplorer';
import { ArrowDown, CalendarDays, CheckCircle2, FileText, LockKeyhole, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: '2026 Building Survey | James Square',
  description: 'James Square building condition and maintenance survey dashboard.',
  robots: { index: false, follow: false },
};

function signature(value: string, secret: string) {
  return createHmac('sha256', secret).update(value).digest('hex');
}
function equal(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

async function unlock(form: FormData) {
  'use server';
  const code = process.env.SURVEY_ACCESS_CODE;
  const secret = process.env.SURVEY_SESSION_SECRET;
  if (!code || !secret || secret.length < 32 || !equal(String(form.get('code') || ''), code)) {
    redirect('/survey?error=1');
  }
  const expiry = String(Date.now() + 3600000);
  (await cookies()).set('js_survey', expiry + '.' + signature(expiry, secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/survey',
    maxAge: 3600,
  });
  redirect('/survey');
}

async function lock() {
  'use server';
  (await cookies()).set('js_survey', '', { path: '/survey', maxAge: 0 });
  redirect('/survey');
}

type SurveyData = {
  total?: number;
  blocks?: SurveyBuilding[];
  phaseTotals?: { short: number; medium: number; long: number };
};
const fmt = (n: number) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(n);
const reportNames = [
  'External elevations · Blocks 39–65',
  'Roofing · Block 39',
  'Roofing · Blocks 45–51',
  'Roofing · Block 55',
  'Roofing · Blocks 57–59',
  'Roofing · Block 61',
  'Roofing · Block 65',
];
const phases = [
  { name: 'Investigate & repair', period: 'Years 1–2', field: 'short', colour: 'bg-rose-500', description: 'Priority roofing and render repairs, structural investigations and preliminary surveys where recommended.' },
  { name: 'Renew & improve', period: 'Years 3–5', field: 'medium', colour: 'bg-amber-500', description: 'Planned roofing overlays, insulation and rooflight work, as well as ongoing render and drainage maintenance.' },
  { name: 'Maintain & plan ahead', period: 'Years 6–10', field: 'long', colour: 'bg-emerald-500', description: 'Longer-term replacement allowances, inspections and preventative maintenance. Some future replacement projects remain uncosted.' },
] as const;

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={'rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/75 sm:p-7 ' + className}>{children}</section>;
}

export default async function SurveyPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const secret = process.env.SURVEY_SESSION_SECRET;
  const code = process.env.SURVEY_ACCESS_CODE;
  const [expiry, mac] = ((await cookies()).get('js_survey')?.value || '').split('.');
  const allowed = Boolean(code && secret && secret.length >= 32 && expiry && mac && Number(expiry) > Date.now() && equal(mac, signature(expiry, secret)));
  const error = (await searchParams).error;

  if (!allowed) {
    return <main className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-5xl items-center justify-center px-4 py-10">
      <div className="grid w-full overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl dark:border-white/10 dark:bg-slate-900 md:grid-cols-2">
        <div className="relative min-h-[250px] bg-slate-900 md:min-h-[480px]">
          <Image src="/images/buildingimages/Day-drone-js.png" alt="James Square viewed from above" fill priority sizes="(min-width:768px) 50vw, 100vw" className="object-cover"/>
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent"/>
          <div className="absolute inset-x-0 bottom-0 p-7 text-white">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-200">James Square · Edinburgh</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Our buildings.<br/>Our future.</h1>
            <p className="mt-3 text-sm text-white/85">November 2026 building survey and maintenance overview.</p>
          </div>
        </div>
        <form action={unlock} className="flex flex-col justify-center gap-5 p-7 sm:p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300"><LockKeyhole size={24}/></div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-cyan-700 dark:text-cyan-300">Restricted access</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Building survey</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">Enter the survey access code to explore the reports, building information and 3D model.</p>
          </div>
          <label htmlFor="survey-code" className="text-sm font-semibold">Four-digit access code</label>
          <input id="survey-code" name="code" type="password" inputMode="numeric" pattern="[0-9]{4}" autoComplete="off" maxLength={4} required placeholder="••••" className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-4 text-center text-2xl tracking-[.45em] text-slate-900 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-400/30 dark:border-white/20 dark:bg-slate-800 dark:text-white"/>
          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-300">The code is incorrect or access is not configured.</p>}
          <button type="submit" disabled={!code || !secret || secret.length < 32} className="rounded-2xl bg-cyan-700 px-4 py-4 font-semibold text-white transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-40">Unlock survey</button>
          {(!code || !secret || secret.length < 32) && <p role="status" className="text-xs text-amber-700 dark:text-amber-200">Server-side survey access needs configuring in Vercel before sign-in is available.</p>}
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><ShieldCheck size={16}/> Access expires after one hour.</div>
        </form>
      </div>
    </main>;
  }

  let data: SurveyData = {};
  try {
    const parsed: unknown = JSON.parse(process.env.SURVEY_DATA_JSON || '{}');
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) data = parsed as SurveyData;
  } catch {
    // A missing or invalid private dataset must never break the survey viewer.
  }

  const phasesData = data.phaseTotals;
  const displayedTotal = typeof data.total === 'number' && Number.isFinite(data.total) ? data.total : undefined;
  const hasBudget = Boolean(phasesData && ['short', 'medium', 'long'].every(k => typeof phasesData[k as keyof typeof phasesData] === 'number'));
  const amounts = phasesData ?? { short: 0, medium: 0, long: 0 };
  const all = amounts.short + amounts.medium + amounts.long;

  return <main className="mx-auto max-w-6xl space-y-9 px-4 pb-20 pt-6 text-slate-900 dark:text-slate-100 sm:px-8 sm:pt-10">
    <header className="relative isolate overflow-hidden rounded-[2rem] bg-slate-950 p-7 text-white sm:p-12">
      <Image src="/images/buildingimages/Day-drone-js.png" alt="Aerial image of James Square" fill sizes="100vw" className="object-cover opacity-40"/>
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/65 to-slate-950/20"/>
      <div className="relative flex min-h-[310px] flex-col justify-between gap-8">
        <div className="flex items-start justify-between gap-3">
          <p className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-[.16em] backdrop-blur">James Square · Survey 2026</p>
          <form action={lock}><button className="rounded-full border border-white/30 px-4 py-2 text-xs font-semibold backdrop-blur hover:bg-white/10">Lock page</button></form>
        </div>
        <div className="max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Our buildings.<br/>Our future.</h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-200 sm:text-lg">Explore the condition of James Square, understand recommended maintenance, and discover the site in 3D.</p>
          <a href="#survey-explore" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-900">Start exploring <ArrowDown size={16}/></a>
        </div>
      </div>
    </header>

    <div className="grid gap-3 sm:grid-cols-3">
      <Card><p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">Survey reports</p><p className="mt-2 text-3xl font-semibold">7</p><p className="mt-2 text-xs text-slate-600 dark:text-slate-300">November 2026 · F3 Building Surveyors</p></Card>
      <Card><p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">Buildings covered</p><p className="mt-2 text-3xl font-semibold">39–65</p><p className="mt-2 text-xs text-slate-600 dark:text-slate-300">Roofing and external elevations</p></Card>
      <Card><p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">Indicative budget</p><p className="mt-2 text-3xl font-semibold tabular-nums">{displayedTotal !== undefined ? fmt(displayedTotal) : 'Pending'}</p><p className="mt-2 text-xs text-slate-600 dark:text-slate-300">Estimates are not approved expenditure</p></Card>
    </div>

    <div id="survey-explore" className="scroll-mt-24"><SurveyExplorer buildings={Array.isArray(data.blocks) ? data.blocks : []}/></div>

    <Card>
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-700 dark:text-cyan-300"><CalendarDays size={17}/> Maintenance priorities</div>
      <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">A ten-year view</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">The periods below are surveyors’ suggested planning horizons. They are not agreed construction dates or a schedule of approved projects.</p>
      {hasBudget && <div className="mt-6 flex h-3 overflow-hidden rounded-full">
        {phases.map(p => <div key={p.field} className={p.colour} style={{width: ((all > 0 ? amounts[p.field] / all * 100 : 0)) + '%'}} />)}
      </div>}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {phases.map(p => <div key={p.field} className="rounded-2xl bg-slate-50 p-5 dark:bg-white/5">
          <div className={'mb-4 h-1.5 w-14 rounded-full ' + p.colour}/>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">{p.period}</p>
          <h3 className="mt-2 text-lg font-semibold">{p.name}</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{p.description}</p>
          {hasBudget && <p className="mt-4 text-xl font-semibold tabular-nums">{fmt(amounts[p.field])}</p>}
        </div>)}
      </div>
      {!hasBudget && <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">The detailed financial breakdown will appear after the private survey dataset has been configured.</p>}
    </Card>

    <div className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
      <Card>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-700 dark:text-cyan-300"><FileText size={17}/> Source reports</div>
        <h2 className="mt-3 text-2xl font-semibold">The documents behind the findings</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Seven survey reports inform this portal. The original documents are not made available through public file URLs on this page.</p>
        <div className="mt-4 grid gap-2">{reportNames.map(n => <div key={n} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm dark:border-white/10"><FileText size={17} className="mt-0.5 shrink-0 text-cyan-700 dark:text-cyan-300"/><span>{n}</span></div>)}</div>
      </Card>
      <Card>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-700 dark:text-cyan-300"><CheckCircle2 size={17}/> Reading the survey</div>
        <h2 className="mt-3 text-2xl font-semibold">What the figures mean</h2>
        <div className="mt-5 space-y-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
          <p><strong className="text-slate-900 dark:text-white">Condition:</strong> A summary of observations made during the 2026 inspections, not a guarantee that every part of the building was accessible.</p>
          <p><strong className="text-slate-900 dark:text-white">Costs:</strong> Indicative budget allowances from the reports. They are not contractor quotations or individual flat liabilities.</p>
          <p><strong className="text-slate-900 dark:text-white">Recommendations:</strong> Proposed work by surveyors. Any agreed, scheduled or completed work must be recorded separately.</p>
          <p><strong className="text-slate-900 dark:text-white">Further investigation:</strong> Some conclusions depend on core tests, asbestos refurbishment surveys or structural advice.</p>
        </div>
        <Link href="/owners" className="mt-6 inline-block rounded-xl bg-cyan-700 px-4 py-3 text-sm font-semibold text-white">Return to owners’ area</Link>
      </Card>
    </div>
    <p className="text-center text-xs leading-5 text-slate-500 dark:text-slate-400">James Square · Building Survey 2026. This guide is for understanding the source reports and does not replace professional advice or formal maintenance decisions.</p>
  </main>;
}
