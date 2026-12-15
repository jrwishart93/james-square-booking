import Link from 'next/link';
import Image from 'next/image';

export const metadata = { title: 'Building Survey | James Square' };

const sections = [
 ['01','Explore the buildings','Find your block and understand its roof and external elevations.'],
 ['02','Maintenance priorities','Understand the short, medium and longer-term recommendations.'],
 ['03','Costs and funding','Explore indicative estimates separately from approved expenditure.'],
 ['04','Survey documents','Read the original reports and supporting evidence when secure access is available.'],
];

export default function SurveyPage() {
 return <main className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-8 sm:py-12">
 <style>{`
 @keyframes survey-enter { from { opacity:0; transform:translateY(24px) } to { opacity:1; transform:translateY(0) } }
 @media (prefers-reduced-motion:no-preference) {
 .survey-hero { animation:survey-enter .8s ease-out both }
 @supports (animation-timeline:view()) {
 .survey-reveal { animation:survey-enter linear both; animation-timeline:view(); animation-range:entry 0% entry 85% }
 }}
 `}</style>
 <header className="survey-hero relative isolate overflow-hidden rounded-[2rem] bg-slate-950 text-white">
 <Image src="/images/buildingimages/Day-drone-js.png" alt="Aerial view of James Square" fill priority sizes="100vw" className="object-cover opacity-55"/>
 <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent"/>
 <div className="relative flex min-h-[440px] flex-col justify-end p-6 sm:min-h-[540px] sm:p-12">
 <p className="mb-4 text-xs font-semibold uppercase tracking-[.25em] text-cyan-200">James Square · Building maintenance</p>
 <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">Understanding our buildings.</h1>
 <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">A clearer view of building condition, planned maintenance and the evidence behind future repair decisions.</p>
 <a href="#explore" className="mt-6 w-fit rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950">Explore the survey ↓</a>
 </div></header>
 <section id="explore" className="scroll-mt-24 space-y-5">
 <p className="text-xs font-bold uppercase tracking-widest text-cyan-700 dark:text-cyan-300">Building survey hub</p>
 <h2 className="text-3xl font-semibold tracking-tight">Everything in one place</h2>
 <div className="grid gap-4 sm:grid-cols-2">{sections.map(([number,title,description])=><article key={number} className="survey-reveal rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/70"><span className="text-sm font-semibold text-cyan-700 dark:text-cyan-300">{number}</span><h3 className="mt-4 text-xl font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{description}</p></article>)}</div>
 </section>
 <section className="survey-reveal rounded-3xl border border-slate-200 p-6 dark:border-white/10 sm:p-8">
 <h2 className="text-2xl font-semibold">How to read the maintenance plan</h2>
 <div className="mt-5 grid gap-4 sm:grid-cols-3">{[['bg-rose-500','Years 1–2','Short term'],['bg-amber-500','Years 3–5','Medium term'],['bg-emerald-500','Years 6–10','Longer term']].map(([color,period,label])=><div key={period} className="rounded-2xl bg-slate-100 p-4 dark:bg-slate-800"><div className={'mb-4 h-1.5 rounded-full '+color}/><p className="text-sm text-slate-500 dark:text-slate-400">{period}</p><h3 className="mt-1 font-semibold">{label}</h3></div>)}</div>
 <p className="mt-5 text-sm text-slate-600 dark:text-slate-300">Survey recommendations are not confirmed construction dates or approved expenditure.</p>
 </section>
 <section className="survey-reveal rounded-3xl bg-slate-900 p-6 text-white sm:p-9"><h2 className="text-2xl font-semibold">Owners’ survey information</h2><p className="mt-3 max-w-xl text-slate-300">Detailed findings, estimates and confidential reports are awaiting secure publication. Contact the factor for current information.</p><div className="mt-5 flex flex-wrap gap-3"><Link href="/owners" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-900">Owners’ area</Link><Link href="/myreside" className="rounded-full border border-white/30 px-5 py-3 text-sm font-semibold">Factor information</Link></div></section>
 </main>;
}
