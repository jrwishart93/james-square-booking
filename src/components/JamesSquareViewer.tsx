'use client';
import Image from 'next/image';
import Script from 'next/script';
import { createElement, useEffect, useRef, useState, type ElementType } from 'react';
import { Box, Camera, Maximize2, Minimize2, Pause, Play, RotateCcw, Sun, Moon, Loader2 } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { LightingControls, modelLighting, useNight, type Lighting } from './JamesSquareLighting';

type ViewerElement = HTMLElement & { getCameraOrbit?:()=>{toString:()=>string}; getCameraTarget?:()=>{toString:()=>string}; cameraOrbit?:string; cameraTarget?:string; jumpCameraToGoal?:()=>void };
const control='flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-cyan-600 disabled:opacity-40 dark:text-slate-200 dark:hover:bg-white/10';
export default function JamesSquareViewer({survey=false}:{survey?:boolean}) {
  const [view,setView]=useState<'aerial'|'3d'>('aerial');
  const [lighting,setLighting]=useState<Lighting>(survey?'day':'auto');
  const night=useNight(lighting);
  const [ready,setReady]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const [failed,setFailed]=useState(false);
  const [spin,setSpin]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const [revision,setRevision]=useState(0);
  const node=useRef<ViewerElement|null>(null);
  const camera=useRef<{orbit:string;target:string}|null>(null);
  const reduced=useReducedMotion();
  const source=modelLighting(night).src;
  useEffect(()=>{setLoaded(false);setFailed(false);},[source]);
  useEffect(()=>{
    if(!expanded)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setExpanded(false);};
    window.addEventListener('keydown',close);
    return()=>{document.body.style.overflow=previous;window.removeEventListener('keydown',close);};
  },[expanded]);
  useEffect(()=>{
    if(view!=='3d'||!ready)return;
    const el=node.current;
    if(!el)return;
    const load=()=>{setLoaded(true);setFailed(false);if(camera.current){el.cameraOrbit=camera.current.orbit;el.cameraTarget=camera.current.target;el.jumpCameraToGoal?.();}};
    const error=()=>{setFailed(true);setLoaded(false);};
    el.addEventListener('load',load);el.addEventListener('error',error);
    if((el as ViewerElement & {loaded?:boolean}).loaded)load();
    return()=>{el.removeEventListener('load',load);el.removeEventListener('error',error);};
  },[view,ready,revision,source]);
  const chooseLighting=(mode:Lighting)=>{
    const el=node.current;
    if(el?.getCameraOrbit&&el.getCameraTarget)camera.current={orbit:el.getCameraOrbit().toString(),target:el.getCameraTarget().toString()};
    setLighting(mode);
  };
  const open=()=>{setFailed(false);setLoaded(false);setView('3d');};
  const reset=()=>{camera.current=null;setLoaded(false);setFailed(false);setRevision(v=>v+1);};
  return <div className={expanded?'fixed inset-0 z-[9999] flex flex-col overflow-y-auto bg-white p-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))] dark:bg-slate-950':'overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-white/10 dark:bg-slate-900'}>
    {view==='3d'&&<Script src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js" type="module" strategy="afterInteractive" onReady={()=>{void customElements.whenDefined('model-viewer').then(()=>setReady(true));}} onError={()=>setFailed(true)}/>}
    <div className="flex flex-wrap items-center justify-between gap-2 p-2 sm:p-3">
      <div role="group" aria-label="Site view" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/5">
        {(['aerial','3d'] as const).map(v=><button key={v} type="button" aria-pressed={view===v} onClick={()=>v==='3d'?view!=='3d'&&open():setView('aerial')} className={'flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition '+(view===v?'bg-white text-slate-950 shadow-sm dark:bg-slate-700 dark:text-white':'text-slate-500 dark:text-slate-400')}>{v==='aerial'?<Camera size={15}/>:<Box size={15}/>} {v==='aerial'?'Aerial':'3D model'}</button>)}
      </div>
      {view==='3d'&&<LightingControls mode={lighting} onChange={chooseLighting} auto={!survey}/>}
    </div>
    <div className={'relative isolate overflow-hidden '+(expanded?'min-h-[300px] flex-1':'h-[clamp(320px,52svh,520px)] sm:h-auto sm:aspect-video')} style={{background:night&&view==='3d'?'linear-gradient(160deg,#07101e,#263952)':'linear-gradient(160deg,#dbe9f2,#f1f5f7)'}}>
      {view==='aerial'?<><Image src="/images/buildingimages/Day-drone-js.png" alt="Aerial photograph of James Square" fill sizes="(min-width: 1024px) 1000px, 100vw" className="object-cover"/><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 pt-12"><button type="button" onClick={open} className="flex min-h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-slate-950 shadow-sm"><Box size={17}/> Explore in 3D</button></div></>:<>
        {ready&&createElement('model-viewer' as ElementType,{key:revision,...modelLighting(night),ref:node,alt:'Interactive 3D model of James Square, Edinburgh','camera-controls':'','touch-action':'pan-y','camera-target':'0m 4m -2m','camera-orbit':'25deg 58deg 150m','max-camera-orbit':'auto 85deg auto','min-camera-orbit':'auto auto 15m','field-of-view':'35deg','auto-rotate':spin&&!reduced?'':undefined,'rotation-per-second':'4deg','interaction-prompt':'none',style:{position:'absolute',inset:0,width:'100%',height:'100%',display:'block'}})}
        {!loaded&&!failed&&<div role="status" className="pointer-events-none absolute inset-0 flex items-center justify-center"><span className="flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-medium text-slate-800 shadow-sm"><Loader2 size={16} className="animate-spin"/> Loading model</span></div>}
        {failed&&<div role="alert" className="absolute inset-0 grid place-content-center gap-3 bg-slate-100 p-5 text-center text-sm text-slate-800"><p>Unable to load the 3D model.</p><button type="button" onClick={()=>{if(!ready){window.location.reload();return;}reset();}} className="rounded-xl bg-slate-900 px-4 py-3 text-white">Try again</button><button type="button" onClick={()=>setView('aerial')}>Return to aerial view</button></div>}
        <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-800">{night?<Moon size={13}/>:<Sun size={13}/>} {night?'Night':'Day'}</span>
      </>}
    </div>
    <div className="flex items-center gap-1 border-t border-slate-100 p-2 dark:border-white/10">
      {view==='3d'&&<><button type="button" className={control} disabled={!loaded||!!reduced} aria-pressed={spin} onClick={()=>setSpin(v=>!v)}>{spin?<Pause size={17}/>:<Play size={17}/>} {spin?'Pause':'Rotate'}</button><button type="button" className={control} disabled={!ready} onClick={reset}><RotateCcw size={17}/> Reset</button></>}
      <button type="button" className={control} aria-pressed={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?<Minimize2 size={17}/>:<Maximize2 size={17}/>} {expanded?'Close':'Expand'}</button>
    </div>
    <p className="px-4 pb-3 text-center text-xs text-slate-500 dark:text-slate-400">{view==='3d'?'Drag to rotate · Pinch to zoom · Two fingers to pan':'James Square, Edinburgh'}</p>
  </div>;
}
