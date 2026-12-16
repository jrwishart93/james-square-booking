'use client';
import { useEffect, useState } from 'react';
export type Lighting = 'day' | 'night' | 'auto';
function isNight() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/London', year:'numeric', month:'numeric', day:'numeric', hour:'numeric', minute:'numeric', hourCycle:'h23'}).formatToParts(now);
  const get = (key: string) => Number(parts.find(p => p.type === key)?.value);
  const y=get('year'), m=get('month'), d=get('day');
  const n=(Date.UTC(y,m-1,d)-Date.UTC(y,0,1))/86400000+1;
  const g=2*Math.PI/365*(n-1);
  const eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
  const dec=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
  const lat=55.95*Math.PI/180;
  const angle=Math.acos(Math.max(-1,Math.min(1,(Math.cos(90.833*Math.PI/180)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec)))))*180/Math.PI;
  const noon=720+4*3.19-eq;
  const utc=now.getUTCHours()*60+now.getUTCMinutes();
  return utc<noon-4*angle || utc>=noon+4*angle;
}
export function useNight(mode: Lighting) {
  const [night,setNight]=useState(false);
  useEffect(()=>{const update=()=>setNight(mode==='night'||(mode==='auto'&&isNight()));update();const timer=setInterval(update,60000);return ()=>clearInterval(timer);},[mode]);
  return mode==='auto'?night:mode==='night';
}
export function LightingControls({mode,onChange,auto=false}:{mode:Lighting;onChange:(mode:Lighting)=>void;auto?:boolean}) {
  const modes: Lighting[]=auto?['day','night','auto']:['day','night'];
  return <div role="group" aria-label="Model lighting" className="mt-3 grid grid-flow-col auto-cols-fr gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800 sm:inline-grid">{modes.map(value=><button type="button" key={value} aria-pressed={mode===value} onClick={()=>onChange(value)} className={'min-h-11 rounded-xl border px-2 py-2 text-xs font-semibold sm:px-4 sm:text-sm '+(mode===value?'border-cyan-700 bg-cyan-700 text-white':'border-slate-300 bg-white text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-white')}>{value==='day'?'☀ Day':value==='night'?'☾ Night':'Auto'}</button>)}</div>;
}
export const modelLighting=(night:boolean)=>({src:night?'/models/james_square_model_night.glb':'/models/james_square_model.glb','environment-image':night?'/models/night_env.hdr':'neutral',exposure:night?'0.9':'1.0','shadow-intensity':night?'0':'0.6'});
