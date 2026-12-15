import Link from 'next/link';
import Image from 'next/image';
import GradientBG from '@/components/GradientBG';

export const metadata = { title: 'Building survey & maintenance | James Square', robots: { index: false, follow: false } };

export default function BuildingSurveyPage() {
  return (
    <GradientBG className="relative isolate min-h-screen px-4 py-10 md:px-8">
      <div className="mx-auto max-w-5xl space-y-8 text-slate-900 dark:text-slate-100">
        <Link href="/owners/secure" className="text-sm font-semibold text-cyan-700 dark:text-cyan-300">← Owners area</Link>
        <header className="grid items-center gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-300">James Square · Owners</p>
            <h1 className="text-4xl font-semibold tracking-tight">Building survey &amp; maintenance</h1>
            <p className="text-slate-600 dark:text-slate-300">A dedicated space for building condition information, recommended maintenance and supporting documents.</p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
            <Image src="/images/buildingimages/Day-drone-js.png" alt="Aerial view of James Square" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          </div>
        </header>
        <section className="rounded-3xl border border-slate-200 bg-white/80 p-6 dark:border-white/10 dark:bg-slate-900/60">
          <h2 className="text-xl font-semibold">Survey information</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">The detailed survey dashboard and supporting documents are being prepared for secure access. Please contact the committee or factor for current information.</p>
          <Link href="/myreside" className="mt-5 inline-block rounded-xl bg-cyan-700 px-4 py-2 text-sm font-semibold text-white">Factor information</Link>
        </section>
        <div className="grid gap-4 sm:grid-cols-3">
          {['Building condition','Maintenance priorities','Survey documents'].map(title => <section key={title} className="rounded-2xl border border-slate-200 bg-white/80 p-5 dark:border-white/10 dark:bg-slate-900/60"><h2 className="font-semibold">{title}</h2><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Awaiting secure publication.</p></section>)}
        </div>
      </div>
    </GradientBG>
  );
}
