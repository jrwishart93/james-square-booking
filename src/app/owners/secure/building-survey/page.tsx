'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft, ArrowUpRight, Building2, CalendarClock, ClipboardList,
  FileText, Info, Layers3, MapPinned, PoundSterling, ShieldAlert, Wrench,
} from 'lucide-react';
import GradientBG from '@/components/GradientBG';

type SurveyTopic = 'elevations' | 'roof';
type BlockId = '39' | '45' | '51' | '55' | '57–59' | '61' | '65';
type BlockEntry = {
  id: BlockId;
  elevations: string;
  roof?: string;
  priority: string;
  elevationPages: string;
  roofPages?: string;
};

const buildings: BlockEntry[] = [
  {
    id: '39',
    elevations: 'Generally fair elevations. The survey recorded rear ground-floor cracking, recommended further investigation and minor render repairs, and debris in a gutter.',
    priority: 'Structural engineer review and localised repairs recommended in years 1–2.',
    elevationPages: 'Elevations report, pp. 5, 7',
  },
  {
    id: '45',
    elevations: 'Generally fair front elevation, with local areas of defective render and decayed portico timber. Loose render and rotten fascia to the rear require attention.',
    roof: 'The shared 45–51 roof report identifies defects to the main flat roof and drainage, with local repairs and wider longer-life options subject to investigation.',
    priority: 'Rear render, fascia and roof-related repairs recommended in years 1–2.',
    elevationPages: 'Elevations report, pp. 5, 7',
    roofPages: '45–51 roofing report, pp. 5–10',
  },
  {
    id: '51',
    elevations: 'Cracked and hollow-sounding render, especially on the west and rear elevations. The report recommends a structural engineer review of significant high-level cracking and repairs to the entrance portico.',
    roof: 'The mastic asphalt roof has cracked and wrinkled areas, previous repairs and signs of ponding. The viewing terrace requires drainage checks, clearing and repairs.',
    priority: 'Structural engineer review, render repairs and roof investigations recommended in years 1–2.',
    elevationPages: 'Elevations report, pp. 5, 7–9',
    roofPages: '45–51 roofing report, pp. 5–10',
  },
  {
    id: '55',
    elevations: 'Cracking and hollow-sounding render, including significant high-level cracking. Some previous patch repairs are described as poor. Portico waterproofing and timberwork require repairs.',
    priority: 'Structural engineer review, render and portico repairs recommended in years 1–2.',
    elevationPages: 'Elevations report, pp. 5–7',
  },
  {
    id: '57–59',
    elevations: 'The elevations were described as generally in good condition. Smaller items include repairs and decoration to the canopy and corrosion to metal window planters.',
    priority: 'Minor near-term repairs and ongoing maintenance recommended.',
    elevationPages: 'Elevations report, pp. 6–7',
  },
  {
    id: '61',
    elevations: 'Cracking to the east gable and beneath the front kneeler stones, with minor low-level hollow render and a movement joint requiring attention at the rear.',
    priority: 'Front and gable cracking repairs recommended in years 1–2; some minor repairs in years 3–5.',
    elevationPages: 'Elevations report, pp. 6–7',
  },
  {
    id: '65',
    elevations: 'Hollow-sounding and cracked render, including above the entrance and at the swimming-pool patio. Some elevations require short-term repairs.',
    roof: 'The pitched slate roof is generally in fair condition but has slipped and broken slates, gutter defects and incomplete felt detailing at eaves. A full re-slate is budgeted for the longer term.',
    priority: 'Local render and slate repairs recommended in years 1–2; full re-slate budgeted in years 6–10.',
    elevationPages: 'Elevations report, pp. 5, 8',
    roofPages: '65 roofing report, pp. 5–7',
  },
];

const budgets = [
  { label: 'External elevations', short: 160716, medium: 203244, longer: 0, total: 363960 },
  { label: 'Roofs, blocks 45–51', short: 65344.32, medium: 354097.01, longer: 0, total: 419441.33 },
  { label: 'Roof, block 65', short: 17328, medium: 0, longer: 61036.8, total: 78364.8 },
] as const;

const total = budgets.reduce((sum, item) => sum + item.total, 0);
const phaseTotals = {
  short: budgets.reduce((sum, item) => sum + item.short, 0),
  medium: budgets.reduce((sum, item) => sum + item.medium, 0),
  longer: budgets.reduce((sum, item) => sum + item.longer, 0),
};
const money = (amount: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);

const glossary = [
  ['Bossed render', 'Render that sounds hollow when tapped, which can indicate loss of adhesion.'],
  ['Ponding', 'Water remaining on a roof rather than draining away.'],
  ['Portico', 'The covered entrance structure to a building.'],
  ['Mansard', 'The steeply sloping slate-clad section near the top of a building.'],
  ['Copes', 'Protective caps or stones on top of a wall.'],
  ['Fascia', 'The board along an edge of a roof, usually supporting guttering.'],
];

function Surface({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={'rounded-3xl border border-slate-200/75 bg-white/85 p-5 shadow-[0_12px_42px_rgba(15,23,42,0.06)] backdrop-blur-lg dark:border-white/10 dark:bg-slate-900/70 sm:p-7 ' + className}>
      {children}
    </section>
  );
}

export default function BuildingSurvey2026Page() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [selected, setSelected] = useState<BlockId>('51');
  const [topic, setTopic] = useState<SurveyTopic>('elevations');

  useEffect(() => {
    if (sessionStorage.getItem('owners_secure_access') !== 'true') {
      router.replace('/owners');
    } else {
      setAuthorized(true);
    }
  }, [router]);

  const building = useMemo(() => buildings.find((entry) => entry.id === selected)!, [selected]);
  if (!authorized) return null;

  return (
    <GradientBG className="relative isolate min-h-screen w-screen -ml-[calc((100vw-100%)/2)] -mr-[calc((100vw-100%)/2)] px-4 py-8 md:px-8 md:py-12">
      <div className="mx-auto max-w-6xl space-y-8 text-slate-900 dark:text-slate-100">
        <Link href="/owners/secure" className="inline-flex items-center gap-2 text-sm font-medium text-cyan-700 hover:underline dark:text-cyan-300">
          <ArrowLeft size={16} aria-hidden="true" /> Back to owners area
        </Link>

        <header className="grid items-center gap-7 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50/80 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-800 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-200">
              <Building2 size={15} aria-hidden="true" /> Owners area · Survey 2026
            </div>
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">Building survey <span className="text-slate-500 dark:text-slate-400">& maintenance</span></h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Explore the November 2026 building fabric survey by block, understand recommended works and see the surveyors’ indicative ten-year budgets.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
              <span className="rounded-xl border border-slate-200 bg-white/65 px-3 py-2 dark:border-white/10 dark:bg-white/5">F3 Building Surveyors</span>
              <span className="rounded-xl border border-slate-200 bg-white/65 px-3 py-2 dark:border-white/10 dark:bg-white/5">Project 26051</span>
              <span className="rounded-xl border border-slate-200 bg-white/65 px-3 py-2 dark:border-white/10 dark:bg-white/5">November 2026</span>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/50 bg-slate-200 shadow-xl dark:border-white/10">
            <Image src="/images/buildingimages/Day-drone-js.png" alt="Aerial photograph of James Square and its surrounding buildings" fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" priority />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent px-5 pb-5 pt-16 text-white">
              <div className="flex items-center gap-2 text-sm font-medium"><MapPinned size={16} aria-hidden="true" /> James Square, Edinburgh</div>
              <p className="mt-1 text-xs text-white/80">Site photograph for orientation. Select a building below to read its findings.</p>
            </div>
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-3">
          <Surface className="sm:col-span-1">
            <div className="mb-3 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-300"><ClipboardList size={17} /> Survey conclusion</div>
            <div className="text-2xl font-semibold">Generally fair</div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">The survey identifies necessary repairs and further investigations. This is not a statement that every area was inspected.</p>
          </Surface>
          <Surface>
            <div className="mb-3 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-300"><Layers3 size={17} /> Reports supplied</div>
            <div className="text-3xl font-semibold tabular-nums">3</div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">One development-wide elevations report and two roofing reports.</p>
          </Surface>
          <Surface>
            <div className="mb-3 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-300"><PoundSterling size={17} /> Combined indicative budget</div>
            <div className="text-2xl font-semibold tabular-nums">{money(total)}</div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Including VAT, with professional fees as allowed in each report. Not an approved spend.</p>
          </Surface>
        </div>

        <Surface>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-300"><MapPinned size={16} /> Explore the buildings</div>
              <h2 className="mt-2 text-2xl font-semibold">Find your block</h2>
              <p className="mt-2 max-w-3xl text-sm text-slate-600 dark:text-slate-300">Choose a block to view the surveyors’ observations. The roofing tab only covers the roof reports supplied for blocks 45–51 and 65.</p>
            </div>
            <div role="group" aria-label="Survey type" className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-slate-800">
              {(['elevations','roof'] as const).map((value) => (
                <button key={value} type="button" onClick={() => setTopic(value)} aria-pressed={topic === value}
                  className={'rounded-lg px-4 py-2 text-sm font-semibold transition ' + (topic === value ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-600 dark:text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white')}>
                  {value === 'roof' ? 'Roofing' : 'Elevations'}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-7" role="group" aria-label="Select building">
            {buildings.map((entry) => (
              <button key={entry.id} type="button" onClick={() => setSelected(entry.id)} aria-pressed={selected === entry.id}
                className={'min-h-14 rounded-2xl border px-2 text-base font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ' +
                (selected === entry.id
                  ? 'border-cyan-700 bg-cyan-700 text-white shadow-md dark:border-cyan-400 dark:bg-cyan-500 dark:text-slate-950'
                  : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-cyan-400 hover:bg-cyan-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-cyan-500/10')}>
                {entry.id}
              </button>
            ))}
          </div>

          <div aria-live="polite" className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5 dark:border-white/10 dark:bg-white/5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-2xl font-semibold">Block {building.id} <span className="text-base font-normal text-slate-500 dark:text-slate-400">/ {topic === 'roof' ? 'Roofing' : 'Elevations'}</span></h3>
              <span className="rounded-full bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-800 dark:bg-rose-500/15 dark:text-rose-200">Years 1–2 works identified</span>
            </div>
            {topic === 'roof' && !building.roof ? (
              <p className="mt-4 rounded-xl border border-amber-300/50 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-100">
                No dedicated November 2026 roof report for this block was included among the three supplied files. This does <strong>not</strong> indicate that the roof has no defects.
              </p>
            ) : (
              <>
                <p className="mt-4 max-w-4xl text-base leading-relaxed text-slate-700 dark:text-slate-200">{topic === 'roof' ? building.roof : building.elevations}</p>
                <div className="mt-5 rounded-xl border-l-4 border-rose-500 bg-white/80 px-4 py-3 text-sm dark:bg-slate-900/60">
                  <strong>Survey recommendation:</strong> {building.priority}
                </div>
                <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">Source: {topic === 'roof' ? building.roofPages : building.elevationPages}. These are summaries, not the complete findings.</p>
              </>
            )}
          </div>
        </Surface>

        <section className="grid gap-6 lg:grid-cols-2">
          <Surface>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-300"><CalendarClock size={16}/> Planned maintenance</div>
            <h2 className="mt-2 text-2xl font-semibold">Survey priority periods</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">These are the surveyors’ recommended timeframes, not confirmed construction dates.</p>
            <div className="mt-6 space-y-5">
              {[
                { label: 'Years 1–2', name: 'Immediate / short term', color: 'bg-rose-500', items: 'Render, slate, timber and drainage repairs; structural investigations; asbestos refurbishment surveys before roof work.' },
                { label: 'Years 3–5', name: 'Medium term', color: 'bg-amber-500', items: 'Additional render and decoration works; substantial works to the blocks 45–51 roof and related guttering/fascias.' },
                { label: 'Years 6–10', name: 'Longer term', color: 'bg-emerald-500', items: 'Budgeted strip and re-slate at block 65; cyclical decoration and planned maintenance elsewhere.' },
              ].map((period) => (
                <div key={period.label} className="flex gap-4">
                  <div className={'w-1.5 shrink-0 rounded-full ' + period.color} />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{period.label}</p>
                    <h3 className="mt-1 text-base font-semibold">{period.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{period.items}</p>
                  </div>
                </div>
              ))}
            </div>
          </Surface>
          <Surface>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-300"><PoundSterling size={16}/> Budget by timeframe</div>
            <h2 className="mt-2 text-2xl font-semibold">{money(total)}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Combined estimate across the three reports, including VAT.</p>
            <div className="mt-5 flex h-3 overflow-hidden rounded-full" aria-hidden="true">
              <div className="bg-rose-500" style={{ width: (phaseTotals.short / total * 100) + '%' }} />
              <div className="bg-amber-500" style={{ width: (phaseTotals.medium / total * 100) + '%' }} />
              <div className="bg-emerald-500" style={{ width: (phaseTotals.longer / total * 100) + '%' }} />
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              {[
                ['Years 1–2', phaseTotals.short, 'bg-rose-500'],
                ['Years 3–5', phaseTotals.medium, 'bg-amber-500'],
                ['Years 6–10', phaseTotals.longer, 'bg-emerald-500'],
              ].map(([label, value, color]) => (
                <div key={String(label)} className="flex items-center gap-3">
                  <span className={'h-2.5 w-2.5 rounded-sm ' + String(color)} />
                  <dt className="text-slate-600 dark:text-slate-300">{label}</dt>
                  <dd className="ml-auto font-semibold tabular-nums">{money(Number(value))}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="mb-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">By survey report</caption>
                <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                  {budgets.map((item) => (
                    <tr key={item.label}><th scope="row" className="py-3 pr-3 font-medium">{item.label}</th><td className="py-3 text-right font-semibold tabular-nums">{money(item.total)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Surface>
        </section>

        <Surface>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-300"><FileText size={16}/> Source documents</div>
          <h2 className="mt-2 text-2xl font-semibold">Reports and methodology</h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-600 dark:text-slate-300">This page summarises the three F3 Building Surveyors reports below. The original November 2026 PDFs are not hosted here until appropriate sharing permissions and secure document access have been confirmed.</p>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {[
              ['External elevations and boundary walls', '39–65 Caledonian Crescent · 17 November 2026 · 21 pages'],
              ['Roofing: Blocks 45–51', '24 November 2026 · 19 pages'],
              ['Roofing: Block 65', '24 November 2026 · 14 pages'],
            ].map(([name, description]) => (
              <div key={name} className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-white/5">
                <FileText size={20} className="text-cyan-700 dark:text-cyan-300" aria-hidden="true" />
                <h3 className="mt-3 font-semibold">{name}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{description}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">Budget sources: elevations report appendix 1, p. 17; blocks 45–51 roofing report appendix 1, pp. 14–15; block 65 roofing report appendix 1, pp. 9–10. Figures should not be treated as tender quotations, allocations to individual flats, or approved expenditure.</p>
        </Surface>

        <section className="grid gap-6 lg:grid-cols-2">
          <Surface>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-300"><Info size={16}/> Terminology</div>
            <h2 className="mt-2 text-2xl font-semibold">What the survey terms mean</h2>
            <div className="mt-4 divide-y divide-slate-200 dark:divide-white/10">
              {glossary.map(([term, definition]) => (
                <details key={term} className="group py-3">
                  <summary className="cursor-pointer list-none font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500">{term} <span className="float-right text-slate-400 group-open:rotate-180">⌄</span></summary>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{definition}</p>
                </details>
              ))}
            </div>
          </Surface>
          <Surface>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-300"><ShieldAlert size={16}/> Reading the findings</div>
            <h2 className="mt-2 text-2xl font-semibold">Important context</h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              <li>Some rear elevations and the narrow space between blocks 45 and 51 could not be inspected at high level using the access platform.</li>
              <li>Cracking is a survey observation. The report recommends structural engineer assessments for blocks 39, 51 and 55; it does not establish a definitive structural diagnosis.</li>
              <li>The three supplied reports do not comprise a complete roof survey for every block in James Square.</li>
              <li>Estimated access costs might change if elevation and roofing works are combined.</li>
              <li>The reports state that comprehensive tender documentation is needed before contractors price the works.</li>
            </ul>
          </Surface>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-cyan-200/60 bg-cyan-50/80 p-5 dark:border-cyan-400/20 dark:bg-cyan-500/10">
          <div className="flex items-start gap-3">
            <Wrench size={20} className="mt-0.5 shrink-0 text-cyan-700 dark:text-cyan-300" aria-hidden="true" />
            <div>
              <h2 className="font-semibold">An evolving maintenance record</h2>
              <p className="mt-1 max-w-xl text-sm text-slate-600 dark:text-slate-300">This page shows survey recommendations, not live repair progress. Future updates can record approved work, quotations, dates and completion evidence separately.</p>
            </div>
          </div>
          <Link href="/myreside" className="inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-600">
            Factor information <ArrowUpRight size={16} aria-hidden="true"/>
          </Link>
        </div>
      </div>
    </GradientBG>
  );
}
