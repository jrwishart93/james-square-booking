'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FormEvent, useState } from 'react';

import { verifyAccessCode } from '@/app/actions/accessCodes';
import { GlassCard } from '@/components/GlassCard';
import GradientBG from '@/components/GradientBG';

const OWNERS_ACCESS_KEY = 'owners_secure_access';
const COMMITTEE_EMAIL = 'committee@james-square.com';
const EMAIL_SUBJECT = 'Request for owners access code – James Square';
const EMAIL_BODY =
  'I am an owner at James Square and would like to request the access code to the owners section of the website: https://www.james-square.com/owners';
const EMAIL_LINK = `mailto:${COMMITTEE_EMAIL}?subject=${encodeURIComponent(
  EMAIL_SUBJECT
)}&body=${encodeURIComponent(EMAIL_BODY)}`;

const OwnersPage = () => {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [accessCode, setAccessCode] = useState('');
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOwnersAccessSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setShowError(false);

    try {
      // Checked on the server. The code used to be a constant in this file and
      // was therefore readable by anyone who viewed the page source.
      const result = await verifyAccessCode('owners', accessCode);

      if (result.ok) {
        sessionStorage.setItem(OWNERS_ACCESS_KEY, 'true');
        setErrorMessage('');
        const delay = prefersReducedMotion ? 0 : 250;
        window.setTimeout(() => {
          router.replace('/owners/secure');
        }, delay);
        return;
      }

      setErrorMessage(result.error ?? '');
      setShowError(true);
    } catch {
      setErrorMessage('We could not check that code. Please try again.');
      setShowError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GradientBG className="relative isolate min-h-screen w-screen -ml-[calc((100vw-100%)/2)] -mr-[calc((100vw-100%)/2)] px-4 md:px-8 py-12">
      <div className="relative mx-auto max-w-5xl px-2 sm:px-4 md:px-0 space-y-10">
        <header className="pt-5 md:pt-6 space-y-4 md:space-y-5 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-semibold text-neutral-900 dark:text-white">
            Owners Area
          </h1>
          <p className="max-w-3xl text-sm md:text-base text-slate-600 dark:text-slate-300">
            A private space for James Square owners to access secure information and building updates.
          </p>
        </header>

        <div className="space-y-6">
          <GlassCard
            title="Owners access"
            titleClassName="text-slate-800/80 dark:text-slate-100/90"
            className="bg-white/80 border-white/80 shadow-[0_18px_45px_rgba(15,23,42,0.08)] dark:bg-slate-900/30"
          >
            <p className="text-sm text-slate-700 dark:text-slate-200">
              This is a private area for owners of James Square.
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-200">
              Owners can access secure documents, building updates, and the current voting area using an access code.
            </p>
            <div className="space-y-2 pt-2 text-left">
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                The access code was shared at the January 2026 EGM and is available from any committee member or owner.
                The code should only be shared with owners of James Square.
              </p>

              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                <a
                  href={EMAIL_LINK}
                  className="font-semibold text-cyan-700 transition-colors hover:text-cyan-600 dark:text-cyan-300 dark:hover:text-cyan-200"
                >
                  Request access code by email
                </a>
              </p>
            </div>

            <form className="space-y-3 pt-2" onSubmit={handleOwnersAccessSubmit}>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
                Enter owners access code
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="Access code"
                  value={accessCode}
                  onChange={(event) => {
                    setAccessCode(event.target.value);
                    setShowError(false);
                  }}
                  className="w-full rounded-xl border border-black/10 bg-white/85 px-4 py-2 text-sm font-medium text-slate-900 shadow-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/50 focus-visible:border-cyan-500/40 dark:border-white/15 dark:bg-white/20 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-slate-900 bg-white/90 backdrop-blur-lg shadow-[0_6px_18px_rgba(0,0,0,0.08)] border border-black/5 transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.01] hover:shadow-[0_10px_28px_rgba(0,0,0,0.12)] active:translate-y-[1px] active:shadow-[0_4px_12px_rgba(0,0,0,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40 disabled:opacity-70 disabled:cursor-not-allowed dark:bg-white/85 dark:text-slate-900 dark:border-white/20"
                >
                  Enter secure area
                </button>
              </div>
            </form>

            <AnimatePresence>
              {showError && (
                <motion.p
                  initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 4 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: 'easeOut' }}
                  className="text-sm text-rose-600 dark:text-rose-300"
                  role="alert"
                >
                  {errorMessage || 'Incorrect access code.'}
                  <br />
                  If you’re an owner and don’t have the code, please contact the factor or ask another owner.
                </motion.p>
              )}
            </AnimatePresence>
          </GlassCard>

          <GlassCard title="Understanding the building survey" titleClassName="text-slate-800/80 dark:text-slate-100/90" className="bg-white/80 border-white/80 dark:bg-slate-900/30">
            <div className="space-y-5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-300">Planning for the future of James Square</p>
              <p>We appreciate that the recent building survey may cause concern. Its purpose is to help owners understand the condition of our buildings and plan maintenance and funding over the years ahead.</p>
              <div className="rounded-2xl border border-cyan-700/15 bg-cyan-50/70 p-4 dark:bg-cyan-950/30">
                <h3 className="font-semibold text-slate-900 dark:text-white">Estimates, not confirmed bills</h3>
                <p className="mt-2">The figures are indicative budgeting allowances, not contractor quotations, approved expenditure or confirmed individual owner contributions. They should be treated as cautious planning estimates, allowing for potentially costly scenarios, rather than guaranteed final costs. Further investigations, agreed scopes and competitive quotations will help establish actual costs.</p>
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Not everything needs to happen now</h3>
              <p>The recommendations cover a ten-year planning horizon. They do not mean that all works must be undertaken immediately. The aim is to prioritise essential repairs, then develop a manageable programme of future works, subject to professional advice and owner decisions.</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ['1. Essential works', 'Identify urgent repairs and establish the initial funding required.'],
                  ['2. Plan ahead', 'Obtain competitive quotations and agree a realistic maintenance programme.'],
                  ['3. Build up funds', 'Where safe and practical, schedule future repairs to allow time to collect funds in advance.'],
                ].map(([title, body]) => <div key={title} className="rounded-xl border border-black/5 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5"><h4 className="font-semibold text-slate-900 dark:text-white">{title}</h4><p className="mt-2">{body}</p></div>)}
              </div>
              <p>Some initial funding is likely to be needed for essential works. The hope is that other projects can be planned over the coming years, reducing unexpected expenditure without delaying safety-critical repairs.</p>
              <div className="rounded-2xl border border-slate-200 p-4 dark:border-white/15">
                <h3 className="font-semibold text-slate-900 dark:text-white">Protecting owners&apos; financial interests</h3>
                <p className="mt-2">Please keep the survey cost estimates confidential and do not share them with prospective contractors, tradespeople or companies tendering for work. Publishing our budget allowances to bidders could influence quotations. Relevant technical findings can still be shared with professionals through the appropriate channels.</p>
              </div>
              <p>The survey is a starting point for discussion and planning, not a commitment to carry out every recommended project immediately.</p>
              <Link href="/survey" className="inline-flex rounded-full bg-cyan-700 px-5 py-3 font-semibold text-white hover:bg-cyan-800">View building survey (access code required)</Link>
            </div>
          </GlassCard>

          <Link href="/pool3d" className="block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent rounded-3xl">
            <GlassCard
              title="Pool 3D models for owners"
              titleClassName="text-slate-800/80 dark:text-slate-100/90"
              className="bg-white/80 border-white/80 shadow-[0_18px_45px_rgba(15,23,42,0.08)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_22px_55px_rgba(15,23,42,0.12)] dark:bg-slate-900/30"
            >
              <div className="grid gap-5 md:grid-cols-[minmax(0,1.15fr)_minmax(220px,0.85fr)] md:items-center">
                <div className="space-y-3">
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    Owners can view the current pool area scan for maintenance and renovation planning.
                  </p>
                  <span className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-slate-900 bg-white/90 backdrop-blur-lg shadow-[0_6px_18px_rgba(0,0,0,0.08)] border border-black/5 transition-all duration-200 group-hover:scale-[1.01] group-hover:shadow-[0_10px_28px_rgba(0,0,0,0.12)] dark:bg-white/85 dark:text-slate-900 dark:border-white/20">
                    Open pool 3D models
                  </span>
                </div>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/70 bg-slate-200/60 shadow-sm dark:border-white/10 dark:bg-slate-800/50">
                  <Image
                    src="/images/buildingimages/pool-3D-facing-south.jpg"
                    alt="3D model preview of the James Square pool area facing south"
                    fill
                    sizes="(min-width: 768px) 360px, calc(100vw - 64px)"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </div>
            </GlassCard>
          </Link>

        </div>
      </div>
    </GradientBG>
  );
};

export default OwnersPage;
