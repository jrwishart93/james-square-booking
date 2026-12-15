import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHmac, timingSafeEqual } from 'node:crypto';
import Image from 'next/image';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Building Survey | James Square', robots: { index: false, follow: false } };
function signature(value: string, secret: string) { return createHmac('sha256', secret).update(value).digest('hex'); }
function equal(a: string,b: string) { const x=Buffer.from(a),y=Buffer.from(b); return x.length===y.length && timingSafeEqual(x,y); }
async function unlock(form: FormData) {
 'use server';
 const code=process.env.SURVEY_ACCESS_CODE, secret=process.env.SURVEY_SESSION_SECRET;
 if (!code || !secret || secret.length<32 || !equal(String(form.get('code')||''),code)) redirect('/survey?error=1');
 const expiry=String(Date.now()+3600000);
 (await cookies()).set('js_survey',expiry+'.'+signature(expiry,secret),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/survey',maxAge:3600});
 redirect('/survey');
}
async function lock() { 'use server'; (await cookies()).set('js_survey','',{path:'/survey',maxAge:0}); redirect('/survey'); }
type SurveyData={total?:number; blocks?:{name:string;condition:string;findings:string;short:number;medium:number;long:number}[]};
export default async function SurveyPage({searchParams}:{searchParams:Promise<{error?:string}>}) {
 const secret=process.env.SURVEY_SESSION_SECRET, code=process.env.SURVEY_ACCESS_CODE;
 const [expiry,mac]=((await cookies()).get('js_survey')?.value||'').split('.');
 const allowed=!!(code&&secret&&secret.length>=32&&expiry&&mac&&Number(expiry)>Date.now()&&equal(mac,signature(expiry,secret)));
 const error=(await searchParams).error;
 if(!allowed) return <main className="mx-auto max-w-md px-4 py-16"><div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-white/10"><div className="relative h-48"><Image src="/images/buildingimages/Day-drone-js.png" alt="James Square" fill className="object-cover" sizes="448px"/></div><form action={unlock} className="space-y-5 p-7"><p className="text-xs font-bold uppercase tracking-widest text-cyan-600">James Square · Owners</p><h1 className="text-3xl font-semibold">Building survey</h1><p>Enter your access code to view the survey and maintenance information.</p><label className="block text-sm font-medium" htmlFor="code">Access code</label><input id="code" name="code" type="password" inputMode="numeric" autoComplete="off" required maxLength={4} className="w-full rounded-xl border p-3 text-center text-2xl tracking-widest"/>{error&&<p role="alert" className="text-sm text-red-600">Access unavailable or incorrect code.</p>}<button disabled={!code||!secret||secret.length<32} className="w-full rounded-xl bg-cyan-700 p-3 font-semibold text-white disabled:opacity-50">Unlock survey</button>{(!code||!secret||secret.length<32)&&<p className="text-sm">Secure access is being configured.</p>}</form></div></main>;
 let data:SurveyData={}; try { data=JSON.parse(process.env.SURVEY_DATA_JSON||'{}'); } catch {}
 const money=(n:number)=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(n);
 return <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-8"><style>{`@keyframes surveyReveal{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}} @media(prefers-reduced-motion:no-preference){@supports(animation-timeline:view()){.survey-reveal{animation:surveyReveal linear both;animation-timeline:view();animation-range:entry 0% entry 85%}}}`}</style><header className="relative isolate overflow-hidden rounded-3xl bg-slate-950 p-8 text-white sm:p-16"><Image src="/images/buildingimages/Day-drone-js.png" alt="James Square aerial view" fill className="object-cover opacity-30" sizes="100vw"/><div className="relative"><p className="text-sm uppercase tracking-widest">Owners · Building maintenance</p><h1 className="mt-4 text-4xl font-semibold sm:text-6xl">Understanding our buildings</h1><form action={lock}><button className="mt-5 underline">Lock survey</button></form></div></header><section className="survey-reveal rounded-3xl border p-6"><h2 className="text-2xl font-semibold">Maintenance overview</h2>{typeof data.total==='number'&&<p className="mt-3 text-4xl font-semibold">{money(data.total)}</p>}<p className="mt-2">Indicative survey estimates, not approved expenditure.</p></section><section className="survey-reveal rounded-3xl border p-6"><h2 className="text-2xl font-semibold">Explore James Square</h2><div className="relative mt-4 aspect-video overflow-hidden rounded-2xl"><Image src="/images/buildingimages/Day-drone-js.png" alt="James Square aerial photograph" fill className="object-cover" sizes="100vw"/></div><p className="mt-3 text-sm">Interactive 3D model awaiting the Blender export.</p></section><section className="grid gap-4 sm:grid-cols-2">{(data.blocks||[]).map(b=><details key={b.name} className="survey-reveal rounded-3xl border p-5"><summary className="cursor-pointer text-xl font-semibold">{b.name}</summary><p className="mt-3 font-medium">{b.condition}</p><p className="mt-2 whitespace-pre-line">{b.findings}</p><div className="mt-4 grid gap-2">{[['Years 1–2',b.short,'bg-rose-500'],['Years 3–5',b.medium,'bg-amber-500'],['Years 6–10',b.long,'bg-emerald-500']].map(([label,value,color])=><div key={String(label)} className="flex items-center gap-3"><span className={'h-3 w-3 rounded-full '+color}/><span>{label}</span><strong className="ml-auto">{money(Number(value))}</strong></div>)}</div></details>)}</section>{!data.blocks?.length&&<p>Survey data awaiting secure configuration.</p>}</main>;
}
