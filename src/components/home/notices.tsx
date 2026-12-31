'use client';

import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import {
  CalendarDays,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  MapPinned,
} from 'lucide-react';

const telferSubwayNoticeEndsAt = new Date('2026-06-20T00:00:00+01:00');
const telferDiversionMapHref = '/docs/survey/Caledonian%20Crescent%20Footpath%20Closure.pdf';

export function isTelferSubwayNoticeActive(now = new Date()) {
  return now.getTime() < telferSubwayNoticeEndsAt.getTime();
}

/** ------------------------------------------------
 *  Notice summaries (compact homepage cards)
 *  ------------------------------------------------ */
export type NoticeSummary = {
  id: string;
  badge: string;
  title: string;
  summary: string;
  date: string;
  /** urgent = safety/closure, action = resident action needed, info = general news */
  tone: 'urgent' | 'action' | 'info';
  /**
   * The date this notice stops being true. Dated notices MUST set this: it is
   * why the Caledonian Crescent resurfacing banner was still on the homepage
   * three weeks after the works finished. Standing notices (the facilities
   * closure, the current factor) may leave it undefined.
   */
  endsAt?: string;
  /** Optional extra condition, for notices whose relevance is not purely date based. */
  isActive?: () => boolean;
  /**
   * Featured notices render as full announcement cards in the homepage
   * "Latest Community Updates" area (see components/home/communityUpdates.tsx),
   * ahead of the older notices. Everything else shows under "Previous updates".
   */
  featured?: boolean;
  /** Where the card's main button goes, and what it says. Reuse existing routes. */
  href?: string;
  ctaLabel?: string;
  /** Owners-only notices are never shown on the public homepage or /updates. */
  visibility?: 'public' | 'owners';
  /** Drafts are kept here but not shown anywhere until set to 'published'. */
  status?: 'published' | 'draft';
};

/**
 * Ordered newest/most important first. The order here is the order on the
 * homepage and on /updates, so this list is the priority. Keep the `date` as
 * the date the notice was actually issued: re-dating an old notice because the
 * page was redesigned makes it look newer than it is.
 */
export const noticeSummaries: NoticeSummary[] = [
  {
    id: 'community-whatsapp',
    badge: 'Community',
    title: 'Introducing the James Square Community WhatsApp Group',
    summary:
      'A WhatsApp group launched in October 2026 for everyone living at James Square, owners and residents alike, to get to know neighbours, share helpful information and ask questions.',
    date: '11 October 2026',
    tone: 'info',
    featured: true,
    ctaLabel: 'Join Our Community WhatsApp Group',
  },
  {
    id: 'committee-meetings',
    badge: 'Committee',
    title: 'Upcoming James Square Committee Meetings',
    summary:
      'Committee meetings take place at 18:15 in the Conservatory and on Microsoft Teams. The minutes of the 12 October meeting have been approved and published.',
    date: '11 October 2026',
    tone: 'action',
    featured: true,
    href: '/committee-meeting',
    ctaLabel: 'View Meetings, Agendas & RSVP',
  },
  {
    id: 'pool-safety-review',
    badge: 'Swimming pool',
    title: 'January Update: Pool Repairs, Surveys and Funds',
    summary:
      'The Calorex repair has conditional committee approval. Read the latest on pool drainage, building surveys, the survey contribution and further funds received from Fior.',
    date: '1 January 2027',
    tone: 'urgent',
    featured: true,
  },
  {
    id: 'gym-proposal',
    badge: 'Gym proposal',
    title: 'A New Space for Our Gym',
    summary:
      'The committee supports relocating suitable gym equipment from the closed pool area into the former committee room beneath Block 45, to create a small residents’ gym at minimal cost.',
    date: 'October 2026',
    tone: 'action',
    featured: true,
    href: '/gym-area',
    ctaLabel: 'See the Gym Proposal',
  },
  {
    id: 'fior-info',
    badge: "Owners' information",
    title: 'FIOR Property Assets: Information for Owners',
    summary:
      'An independent information resource for owners with questions about payments made to FIOR Property Assets and the changeover to Myreside Management.',
    date: 'October 2026',
    tone: 'info',
    featured: true,
    href: '/fior-info',
    ctaLabel: 'View Fior Information for Owners',
  },
  {
    id: 'pool-facilities',
    badge: 'Resident notice',
    title: 'Pool, Gym and Sauna Closed',
    summary:
      'The swimming pool, gym and sauna closed on safety grounds after the plant room failure and remain closed. No reopening date has been set; see the January 2027 committee update for the latest position.',
    date: 'Updated June 2026',
    tone: 'urgent',
  },
  {
    id: 'agm-voting',
    badge: "Owners' notice",
    title: 'Owner Consultation Results',
    summary:
      'The consultation closed, with the majority of owners supporting progress on the proposals presented following the 2026 AGM.',
    date: 'Updated July 2026',
    tone: 'info',
  },
  {
    id: 'agm-summary',
    badge: 'AGM summary',
    title: 'AGM Summary, 4 June 2026',
    summary:
      'The AGM reviewed the Fior handover, recovery of Trinity sinking fund balances, and the ongoing pool, gym and sauna closure.',
    date: '4 June 2026',
    tone: 'info',
  },
  {
    id: 'myreside',
    badge: 'Property management',
    title: 'Myreside Management',
    summary:
      'Myreside Management took over as property factor for James Square on 1 February 2026. All owner payments, maintenance requests and queries should go to Myreside.',
    date: 'Since 1 February 2026',
    tone: 'info',
  },
  {
    id: 'telfer-subway',
    badge: 'Footpath closure',
    title: 'Telfer Subway / Caledonian Crescent Closure',
    summary:
      'The Telfer Subway was closed to pedestrians and cyclists from Monday 15 to Friday 19 June 2026, with a signed diversion in place.',
    date: '15 to 19 June 2026',
    tone: 'urgent',
    endsAt: '2026-06-20T00:00:00+01:00',
  },
  {
    id: 'caledonian-crescent-resurfacing',
    badge: 'Roadworks',
    title: 'Caledonian Crescent Resurfacing',
    summary:
      "Edinburgh Council's Dalry Side Streets Project resurfaced Caledonian Crescent over approximately four working days from Monday 17 August 2026.",
    date: 'August 2026',
    tone: 'info',
    endsAt: '2026-08-24T00:00:00+01:00',
  },
  {
    id: 'roadworks',
    badge: 'Residents update',
    title: 'Orwell Terrace and Caledonian Crescent Roadworks',
    summary:
      'The footway works at Orwell Terrace and the resurfacing of Caledonian Crescent and the surrounding streets are complete. Roads, parking and bin collections are back to normal.',
    date: 'Completed September 2026',
    tone: 'info',
    endsAt: '2026-09-05T00:00:00+01:00',
  },
];

/** Published and public: the only notices the public pages may render at all. */
export function isNoticePublic(notice: NoticeSummary) {
  return (notice.status ?? 'published') === 'published' && (notice.visibility ?? 'public') === 'public';
}

/** A notice is active until its endsAt passes and any extra condition still holds. */
export function isNoticeActive(notice: NoticeSummary, now = new Date()) {
  if (!isNoticePublic(notice)) return false;
  if (notice.endsAt && now.getTime() >= new Date(notice.endsAt).getTime()) return false;
  if (notice.isActive && !notice.isActive()) return false;
  return true;
}

export function activeNoticeSummaries(now = new Date()) {
  return noticeSummaries.filter((notice) => isNoticeActive(notice, now));
}


/** ------------------------------------------------
 *  Pool & Facilities Notice
 *  ------------------------------------------------ */
export function PoolNotice() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="jqs-glass rounded-2xl border border-l-[3px] border-sky-400/30 border-l-sky-400 bg-gradient-to-br from-sky-500/10 via-cyan-500/10 to-emerald-500/10 p-6 shadow-lg shadow-sky-900/10">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full border border-sky-500/40 bg-sky-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sky-900 dark:text-sky-200">
          Resident notice
        </span>
      </div>

      <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Pool &amp; Facilities: June 2026 Background
      </h2>
      <p className="mt-1 text-xs font-medium uppercase tracking-wide text-sky-800/80 dark:text-sky-200/80">
        Historical update: June 2026
      </p>

      <p className="mt-3 text-sm font-semibold"><Link href="/updates#pool-safety-review" className="underline underline-offset-4">Read the January 2027 update for the current position.</Link></p>
      <div className="mt-3 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
        <p>
          The swimming pool, gym and sauna facilities remain closed due to safety concerns following
          the pool plant room incident and deterioration identified within the pool area. The AGM was
          held on Thursday 4 June 2026, where owners discussed the immediate repair needs and the
          longer-term future of the facilities.
        </p>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="full-update"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="mt-4 space-y-3 border-t border-sky-400/30 pt-4">
                <h3 className="font-semibold text-neutral-900 dark:text-neutral-100">
                  Full Update – Pool &amp; Facilities
                </h3>
                <p>
                  As previously reported, a leak within the pool plant room resulted in water coming
                  into contact with electrical equipment, causing an electrical fault and failure of
                  the dehumidifier system.
                </p>
                <p>
                  Although the dehumidifier has now been repaired and returned to service, the
                  prolonged period of elevated humidity within the pool area caused damage to a
                  number of internal finishes. This included sections of ceiling and decorative
                  cornicing becoming unstable, with some areas partially detaching.
                </p>
                <p>
                  Following these concerns, Myreside instructed F3 Building Surveyors to inspect the
                  pool area and advise whether the facilities remained safe to use. Their
                  recommendation was that the facilities should remain closed until further
                  investigations and remedial works have been completed.
                </p>
                <p>
                  During the inspection, concerns were also raised regarding the possibility of
                  Reinforced Autoclaved Aerated Concrete (RAAC) being present within the structure
                  due to the age of the building. Further investigations were carried out on 28 May
                  2026, and RAAC has now been ruled out.
                </p>
                <p>
                  The surveyor&apos;s report identified a number of items requiring attention before the
                  pool can safely reopen. These include further inspection of the ceiling structure,
                  repairs to damaged or sagging ceiling sections, replacement or repair of loose
                  cornicing, replacement of deteriorated timber boxing around the pool perimeter,
                  inspection of lighting, repairs to flooring around poolside vents, maintenance
                  checks to pool mechanical and electrical systems, and repairs to balcony and tiled
                  areas.
                </p>
                <p>
                  Whilst some of these items could potentially be addressed through targeted repair
                  works, the report has also highlighted wider concerns regarding the overall
                  condition of parts of the pool area. This has prompted discussion about whether
                  owners should simply undertake the minimum repairs required to reopen the facility,
                  or whether a more comprehensive refurbishment project should be considered.
                </p>
                <p>
                  The matter was discussed with owners at the AGM held on Thursday 4 June 2026. No
                  decision has been taken yet. The committee had explored obtaining quotations for
                  immediate make-safe works which could potentially allow the facilities to reopen
                  sooner, but any major expenditure will be subject to further owner consultation
                  before it proceeds.
                </p>
                <p>
                  Options discussed range from temporary repairs of approximately £2,000–£3,000
                  through to a full refurbishment of the pool, sauna and gym facilities. At this
                  stage, owners are encouraged to keep an open mind until all information, reports and
                  potential costs have been fully considered.
                </p>
                <p>
                  The pool and associated facilities will remain closed until the necessary works have
                  been completed and the area has been confirmed safe for use. Full minutes from the
                  AGM will be made available and shared soon, with further updates provided as
                  additional information becomes available.
                </p>
                <div className="rounded-xl border border-sky-400/30 bg-white/35 p-4 text-sm font-medium text-neutral-800 shadow-sm dark:bg-white/10 dark:text-neutral-100">
                  Owners will be consulted before any major expenditure is progressed, and no final
                  decision has been taken on the future scope of pool, gym and sauna works.
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/10 px-4 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50"
          aria-expanded={expanded}
        >
          {expanded ? 'Show less' : 'Read Full Update'}
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="inline-block"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </motion.span>
        </button>
      </div>
    </div>
  );
}

/** ------------------------------------------------
 *  Telfer Subway Footpath Closure Notice
 *  ------------------------------------------------ */
/**
 * Visibility is decided by the page that renders this (see the endsAt date on
 * the matching entry in noticeSummaries), so the component itself always
 * renders. That lets a finished closure sit in the completed section rather
 * than vanishing without a trace.
 */
export function TelferSubwayClosureNotice() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="jqs-glass rounded-2xl border border-l-[3px] border-amber-400/30 border-l-amber-400 bg-gradient-to-br from-amber-500/10 via-orange-500/10 to-yellow-500/10 p-6 shadow-lg shadow-amber-900/10">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-200">
          <MapPinned className="h-3.5 w-3.5" />
          Temporary footpath closure
        </span>
      </div>

      <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Telfer Subway / Caledonian Crescent Closure
      </h2>

      <div className="mt-3 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
        <p>
          The Telfer Subway will be closed to pedestrians and cyclists from Monday 15 June to
          Friday 19 June 2026 while works are carried out near the Caledonian Crescent entrance.
          A signed diversion route will be in place during the closure.
        </p>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="telfer-subway-map"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="mt-4 space-y-4 border-t border-amber-400/30 pt-4">
                <p>
                  Edinburgh Council have advised that the Telfer Subway will be fully closed from
                  Monday 15 June to Friday 19 June 2026. The closure is required due to safety and
                  space constraints while contractors carry out works to construct a new raised
                  table and footway close to the subway entrance at Caledonian Crescent.
                </p>
                <p>
                  Pedestrian and cyclist access through the subway will not be available during
                  this period. A fully signed diversion route will be in place, and residents
                  should allow extra time for journeys while the works are ongoing.
                </p>

                <div className="overflow-hidden rounded-xl border border-amber-400/25 bg-white/60 dark:bg-neutral-950/25">
                  <iframe
                    src={`${telferDiversionMapHref}#toolbar=1&navpanes=0`}
                    title="Telfer Subway diversion map for Caledonian Crescent footpath closure"
                    className="h-[420px] w-full sm:h-[560px]"
                  />
                </div>

                <a
                  href={telferDiversionMapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
                >
                  Open diversion map PDF
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50"
          aria-expanded={expanded}
        >
          {expanded ? 'Hide diversion map' : 'View diversion map'}
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="inline-block"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </motion.span>
        </button>
      </div>
    </div>
  );
}

/** ------------------------------------------------
 *  AGM Owner Consultation Results Notice
 *  ------------------------------------------------ */
export function AGMOwnerVotingNotice() {
  return (
    <div className="jqs-glass rounded-2xl border border-l-[3px] border-teal-400/30 border-l-teal-400 bg-gradient-to-br from-teal-500/10 via-cyan-500/10 to-emerald-500/10 p-6 shadow-lg shadow-teal-900/10">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-900 dark:text-cyan-200">
          <CalendarDays className="h-3.5 w-3.5" />
          Owners&apos; notice
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-900 dark:text-emerald-200">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Owner consultation complete
        </span>
      </div>

      <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Owner Consultation Results
      </h2>
      <p className="mt-1 text-xs font-medium uppercase tracking-wide text-teal-800/80 dark:text-teal-200/80">
        Updated July 2026
      </p>

      <div className="mt-3 space-y-3 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
        <p>
          Thank you to everyone who took the time to review the AGM documents and return their
          voting forms.
        </p>
        <p>
          The consultation has now closed and the responses received show that the majority of
          owners support progressing the proposals presented following the 2026 AGM.
        </p>
        <p>
          This allows Myreside Management and the Committee to begin moving forward with the agreed
          next steps, including:
        </p>
        <ul className="list-disc space-y-2 pl-5 marker:text-teal-600 dark:marker:text-teal-300">
          <li>Updating the F3 Building Condition Survey.</li>
          <li>
            Progressing work relating to the swimming pool, gym and sauna following professional
            recommendations.
          </li>
          <li>
            Continuing long term planning for future maintenance and investment across James
            Square.
          </li>
        </ul>
        <p>
          Further updates will be published on the website as surveys, quotations and works
          progress.
        </p>
        <p className="font-medium text-teal-900 dark:text-teal-100">
          Thank you to everyone who participated. Your feedback is helping shape the future of
          James Square.
        </p>
      </div>

      <Link
        href="/agm"
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow transition-colors hover:bg-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60"
      >
        View AGM Update
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

/** ------------------------------------------------
 *  AGM Summary
 *  ------------------------------------------------ */
export function AGMNotice() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="jqs-glass rounded-2xl border border-l-[3px] border-violet-400/30 border-l-violet-400 bg-gradient-to-br from-violet-500/10 via-purple-500/10 to-indigo-500/10 p-6 shadow-lg shadow-violet-900/10">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-violet-900 dark:text-violet-200">
          <CalendarDays className="h-3.5 w-3.5" />
          AGM summary
        </span>
      </div>

      <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        AGM Summary – 4 June 2026
      </h2>

      <div className="mt-3 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
        <p>
          The AGM reviewed recent estate matters, including the Fior handover and reconciliation,
          recovery of Trinity sinking fund balances, and the ongoing pool, gym and sauna closure.
        </p>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="agm-detail"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="mt-4 space-y-3 border-t border-violet-400/30 pt-4">
                <p>
                  Discussion covered options for the leisure facilities, the proposed update to
                  the building survey, and the need to plan future repair funds carefully. Owners
                  also considered committee growth, caretaker support and estate management
                  arrangements.
                </p>
                <p>
                  Further consultation will follow before key decisions are taken. Full minutes of
                  the AGM will be made available and shared soon.
                </p>
                <Link
                  href="/agm"
                  className="mt-2 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-violet-700 transition-colors"
                >
                  <CalendarDays className="h-4 w-4" />
                  View AGM summary
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:bg-violet-500/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50"
          aria-expanded={expanded}
        >
          {expanded ? 'Show less' : 'Read more'}
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="inline-block"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </motion.span>
        </button>
      </div>
    </div>
  );
}

/** ------------------------------------------------
 *  Orwell Terrace Roadworks Notice
 *  ------------------------------------------------ */
export function RoadworksNotice() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="jqs-glass rounded-2xl border border-l-[3px] border-neutral-400/30 border-l-neutral-400 bg-white/40 p-6 shadow-lg shadow-neutral-900/5 dark:bg-white/5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full border border-neutral-400/40 bg-neutral-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-neutral-700 dark:text-neutral-300">
          Residents update
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Complete
        </span>
      </div>

      <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Orwell Terrace and Caledonian Crescent Roadworks (Complete)
      </h2>

      <div className="mt-3 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
        <p>
          The roadworks on Caledonian Crescent, Orwell Terrace and the surrounding streets are
          finished. The junction with Dalry Road has reopened, the diversion has been lifted, and
          parking and bin collections are back to normal.
        </p>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="roadworks-detail"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="mt-4 space-y-3 border-t border-amber-400/30 pt-4">
                <p>
                  The works were carried out as part of Edinburgh Council&apos;s Dalry Side Streets
                  improvement project. They covered the footway at the junction of Orwell Terrace
                  and Dalry Road, and the resurfacing of Caledonian Crescent, which took place over
                  approximately four working days from Monday 17 August 2026.
                </p>
                <p>
                  The Orwell Terrace junction with Dalry Road has reopened and the signed diversion
                  has been removed. Parking restrictions and cones have been lifted, and the
                  communal bins that were temporarily moved to the junction with Caledonian
                  Crescent are back in their usual position.
                </p>
                <p>
                  The council has previously indicated that further phases of the Dalry Side
                  Streets project are planned for the wider area. No dates have been confirmed for
                  those, and we will post a notice here if and when they are.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50"
          aria-expanded={expanded}
        >
          {expanded ? 'Show less' : 'Read more'}
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="inline-block"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </motion.span>
        </button>
      </div>
    </div>
  );
}

/** ------------------------------------------------
 *  Myreside Management Notice
 *  ------------------------------------------------ */
export function MyresideNotice() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="jqs-glass rounded-2xl border border-l-[3px] border-emerald-400/30 border-l-emerald-400 bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-cyan-500/10 p-6 shadow-lg shadow-emerald-900/10">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-900 dark:text-emerald-200">
          <Building2 className="h-3.5 w-3.5" />
          Property management
        </span>
      </div>

      <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Myreside Management
      </h2>

      <div className="mt-3 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
        <p>
          Myreside Management are the active property factor for James Square, taking over from
          Fior Asset &amp; Property on 1 February 2026. All owner payments, maintenance requests,
          and management queries should be directed to Myreside.
        </p>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="myreside-detail"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="mt-4 space-y-4 border-t border-emerald-400/30 pt-4">
                <p>
                  Myreside handle day-to-day operations including owner communications, payments,
                  contractor coordination, and routine site oversight.
                </p>
                <p>
                  Owners should no longer make any payments to Fior Asset &amp; Property. If any
                  payments have been made to Fior after 1 February 2026, contact Fior directly to
                  request a refund. If you have not yet set up payment with Myreside, please
                  contact them as soon as possible.
                </p>

                <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/5 p-4 space-y-1 text-sm">
                  <p className="font-semibold text-neutral-900 dark:text-neutral-100">Myreside Management Limited</p>
                  <p>3 Dalkeith Road Mews, Edinburgh EH16 5GA</p>
                  <p>
                    Tel:{' '}
                    <a href="tel:01314663001" className="font-medium hover:underline">
                      0131 466 3001
                    </a>
                  </p>
                  <p>
                    24hr Emergencies:{' '}
                    <span className="font-medium">0131 466 3001 – press 1</span>
                  </p>
                  <p>
                    Email:{' '}
                    <a
                      href="mailto:info@myreside-management.co.uk"
                      className="underline underline-offset-2 hover:text-emerald-700 dark:hover:text-emerald-300"
                    >
                      info@myreside-management.co.uk
                    </a>
                  </p>
                  <p className="text-neutral-500 dark:text-neutral-400 text-xs pt-1">
                    Monday – Friday, 9am – 5:30pm
                  </p>
                </div>

                <Link
                  href="/myreside"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-emerald-700 transition-colors"
                >
                  <Building2 className="h-4 w-4" />
                  Myreside information page
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
          aria-expanded={expanded}
        >
          {expanded ? 'Show less' : 'View more'}
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="inline-block"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </motion.span>
        </button>
      </div>
    </div>
  );
}
