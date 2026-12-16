'use client';

import { useEffect, useRef, useState, createElement, type ElementType } from 'react';
import Image from 'next/image';
import Script from 'next/script';
import { LightingControls, useNight, modelLighting, type Lighting } from '@/components/JamesSquareLighting';
import { motion, useReducedMotion } from 'framer-motion';
import { Box, Camera, Expand, Eye, Info, RotateCcw, Upload, ZoomIn } from 'lucide-react';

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
  const [lighting,setLighting]=useState<Lighting>('day');
  const night=useNight(lighting);
  const [view, setView] = useState<'aerial' | '3d'>('aerial');
  const [selected, setSelected] = useState('51');
  const [modelReady, setModelReady] = useState(false);
  const [localModel, setLocalModel] = useState<string | null>(null);
  const [autoSpin, setAutoSpin] = useState(true);
  const [viewerKey, setViewerKey] = useState(0);
  const canvas = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const selectedBuilding = buildings.find((entry) => entry.name.includes(selected) || (selected === '57–59' && entry.name.includes('57'))) ?? null;
  const modelUrl = localModel || (modelReady ? modelLighting(night).src : null);

  useEffect(() => {
    let mounted = true;
    fetch('/models/james_square_model.glb', { method: 'HEAD', cache: 'no-store' })
      .then((response) => { if (mounted) setModelReady(response.ok); })
      .catch(() => { if (mounted) setModelReady(false); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    return () => { if (localModel) URL.revokeObjectURL(localModel); };
  }, [localModel]);

  const previewLocalModel = (file?: File) => {
    if (!file || !file.name.toLowerCase().endsWith('.glb')) return;
    setLocalModel(URL.createObjectURL(file));
    setView('3d');
  };

  const enter = { initial: reducedMotion ? false : { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.15 }, transition: { duration: 0.55 } };

  return (
    <div className="space-y-7">
      <Script src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js" type="module" strategy="afterInteractive" />

      <motion.section {...enter} className={entranceClass + ' overflow-hidden p-4 sm:p-6'} aria-labelledby="survey-explorer-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-700 dark:text-cyan-300">Explore the development</p>
            <h2 id="survey-explorer-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">See James Square from every angle</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">View the real site from above, or explore the Blender model in 3D. Select a block below to read its survey summary.</p>
          </div>
          <div role="group" aria-label="Choose site view" className="inline-flex shrink-0 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button type="button" onClick={() => setView('aerial')} aria-pressed={view === 'aerial'} className={'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ' + (view === 'aerial' ? 'bg-white text-slate-900 shadow dark:bg-slate-600 dark:text-white' : 'text-slate-600 dark:text-slate-200')}><Camera size={16} /> Aerial</button>
            <button type="button" onClick={() => setView('3d')} aria-pressed={view === '3d'} className={'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ' + (view === '3d' ? 'bg-white text-slate-900 shadow dark:bg-slate-600 dark:text-white' : 'text-slate-600 dark:text-slate-200')}><Box size={16} /> 3D model</button>
          </div>
        </div>

        {view === '3d' && <LightingControls mode={lighting} onChange={setLighting} />}
        <div ref={canvas} className="relative mt-3 w-full overflow-hidden rounded-2xl bg-gradient-to-b from-[#cbdce6] to-[#edf2f4] [&:fullscreen]:h-screen [&:fullscreen]:w-screen">
          {view === 'aerial' ? (
            <div className="relative aspect-[4/3] sm:aspect-video"><Image src="/images/buildingimages/Day-drone-js.png" alt="Aerial photograph of James Square, Edinburgh" fill className="object-cover" sizes="(min-width: 1024px) 1000px, 100vw" priority /></div>
          ) : modelUrl ? (
            <>
              {createElement('model-viewer' as ElementType, {
                key: viewerKey,
                ...modelLighting(night),
                src: modelUrl,
                alt: 'Interactive Blender model of James Square, Caledonian Crescent, Edinburgh',
                'camera-controls': '',
                'touch-action': 'pan-y',
                'camera-target': '0m 4m -2m',
                'camera-orbit': '25deg 58deg 150m',
                'max-camera-orbit': 'auto 85deg auto',
                'min-camera-orbit': 'auto auto 15m',
                'field-of-view': '35deg',
                'auto-rotate': autoSpin && !reducedMotion ? '' : undefined,
                'rotation-per-second': '4deg',
                'interaction-prompt': 'auto',
                className: 'w-full h-[clamp(340px,56svh,560px)] sm:h-auto sm:aspect-video',
                style: { width: '100%', display: 'block', background: night ? 'linear-gradient(#02060f,#1a2c47)' : 'linear-gradient(#7fbaf0,#e4f1f8)' },
              })}
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-2 dark:bg-slate-900 sm:flex sm:flex-wrap">
                <button type="button" onClick={() => setAutoSpin((value) => !value)} className="min-h-11 justify-center rounded-xl bg-slate-950/80 px-3 py-2 text-sm font-semibold text-white backdrop-blur">{autoSpin ? 'Pause rotation' : 'Rotate model'}</button>
                <button type="button" onClick={() => setViewerKey((value) => value + 1)} className="inline-flex items-center gap-1 min-h-11 justify-center rounded-xl bg-slate-950/80 px-3 py-2 text-sm font-semibold text-white backdrop-blur"><RotateCcw size={14} /> Reset view</button>
                <button type="button" onClick={() => { if (canvas.current?.requestFullscreen) void canvas.current.requestFullscreen(); }} className="inline-flex items-center gap-1 min-h-11 justify-center rounded-xl bg-slate-950/80 px-3 py-2 text-sm font-semibold text-white backdrop-blur"><Expand size={14} /> Full screen</button>
              </div>
            </>
          ) : (
            <div className="flex min-h-[340px] flex-col items-center justify-center gap-3 px-5 text-center text-slate-800">
              <Box size={44} className="text-slate-500" strokeWidth={1.25} />
              <h3 className="text-xl font-semibold">3D viewer is ready</h3>
              <p className="max-w-md text-sm">The James Square GLB file is not yet hosted on the website. The aerial view remains available while the model is uploaded.</p>
              <label className="mt-1 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white">
                <Upload size={15} /> Preview a GLB file
                <input type="file" accept=".glb,model/gltf-binary" className="sr-only" onChange={(event) => previewLocalModel(event.target.files?.[0])} />
              </label>
              <p className="text-xs text-slate-600">Local preview only. Selecting a file does not upload it to the website.</p>
            </div>
          )}
        </div>
        <div className="mt-3 flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
          {view === '3d' ? <ZoomIn size={15} className="mt-0.5 shrink-0" /> : <Eye size={15} className="mt-0.5 shrink-0" />}
          <span>{view === '3d' ? 'Drag to rotate, pinch or scroll to zoom, and use two fingers to pan. Building focus controls can be added once the model objects are mapped.' : 'This photograph is for site orientation, not a measured survey drawing.'}</span>
        </div>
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
