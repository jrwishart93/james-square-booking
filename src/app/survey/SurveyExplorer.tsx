'use client';

import { useState } from 'react';
import JamesSquareViewer from '@/components/JamesSquareViewer';
import { motion, useReducedMotion } from 'framer-motion';
import { Box, Info } from 'lucide-react';

export type SurveyBuilding = {
  name: string;
  condition: string;
  findings: string;
  short: number;
  medium: number;
  long: number;
  roof?: string;
  elevations?: string;
  source?: string;
  recommendations?: string[];
};

const buildingNames = ['39', '45', '51', '55', '57–59', '61', '65'];
const euro = (n: number) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(n);
const entranceClass = 'rounded-2xl border border-slate-200 bg-white/90 shadow-sm dark:border-white/10 dark:bg-slate-900/75';

export default function SurveyExplorer({ buildings }: { buildings: SurveyBuilding[] }) {
  const [selected, setSelected] = useState('51');
  const reducedMotion = useReducedMotion();
  const selectedBuilding = buildings.find((entry) => entry.name.includes(selected) || (selected === '57–59' && entry.name.includes('57'))) ?? null;

  const enter = { initial: reducedMotion ? false : { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.15 }, transition: { duration: 0.55 } };

  return (
    <div className="space-y-7">
      <motion.section {...enter} aria-labelledby="survey-explorer-title">
        <h2 id="survey-explorer-title" className="mb-1 text-2xl font-semibold tracking-tight">Explore James Square</h2>
        <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">Explore the site, then select your building below. The model is for orientation, not a measured survey.</p>
        <JamesSquareViewer survey />
      </motion.section>

      <motion.section {...enter} className={entranceClass + ' p-5 sm:p-7'} aria-labelledby="choose-block-title">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="choose-block-title" className="text-2xl font-semibold">Choose your building</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Roof and elevation findings are grouped by building. Blocks 45 and 51 share one roof survey.</p>
          </div>
          <Box size={23} className="shrink-0 text-cyan-700 dark:text-cyan-300" />
        </div>
        <div role="group" aria-label="Select James Square building" className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-7">
          {buildingNames.map((name) => (
            <button key={name} type="button" onClick={() => setSelected(name)} aria-pressed={selected === name}
              className={'min-h-14 rounded-xl border px-1 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-cyan-500 ' + (selected === name ? 'border-cyan-700 bg-cyan-700 text-white' : 'border-slate-200 bg-slate-50 hover:border-cyan-500 dark:border-white/10 dark:bg-white/5')}>{name}</button>
          ))}
        </div>
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-white/10 dark:bg-slate-800/70" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold">Block {selected}</h3>
            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium dark:bg-slate-700">2026 survey</span>
          </div>
          {selectedBuilding ? (
            <div className="mt-4 space-y-3 text-sm leading-6 text-slate-700 dark:text-slate-200">
              <p><strong>Condition:</strong> {selectedBuilding.condition}</p>
              <p className="whitespace-pre-line">{selectedBuilding.findings}</p>
              {selectedBuilding.roof && <p><strong>Roofing:</strong> {selectedBuilding.roof}</p>}
              {selectedBuilding.elevations && <p><strong>Elevations:</strong> {selectedBuilding.elevations}</p>}
              {selectedBuilding.recommendations?.length ? <div><strong>Recommendations</strong><ul className="mt-1 list-disc pl-5">{selectedBuilding.recommendations.map((r, i) => <li key={i}>{r}</li>)}</ul></div> : null}
              <div className="mt-4 grid gap-2 sm:grid-cols-3">{[
                ['Years 1–2', selectedBuilding.short, 'bg-rose-500'],
                ['Years 3–5', selectedBuilding.medium, 'bg-amber-500'],
                ['Years 6–10', selectedBuilding.long, 'bg-emerald-500'],
              ].map(([label, cost, colour]) => <div key={String(label)} className="rounded-xl border border-slate-200 bg-white/70 p-3 dark:border-white/10 dark:bg-white/5"><div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-300"><span className={'h-2.5 w-2.5 rounded-full ' + colour} />{label}</div><p className="mt-1 font-semibold tabular-nums">{euro(Number(cost))}</p></div>)}</div>
              {selectedBuilding.source && <p className="text-xs text-slate-500 dark:text-slate-400">Source: {selectedBuilding.source}</p>}
            </div>
          ) : (
            <div className="mt-3 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
              <Info size={17} className="mt-0.5 shrink-0" />
              <p>The survey summary for this block will appear once the private report dataset has been configured. No confidential documents are stored in this public page code.</p>
            </div>
          )}
        </div>
      </motion.section>
    </div>
  );
}
