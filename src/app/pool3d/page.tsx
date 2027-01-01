import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { ArrowRight, LifeBuoy } from 'lucide-react';

import PoolModelSequence from '@/components/PoolModelSequence';
import PoolBuildHero from '@/components/pool/PoolBuildHero';
import { allFacilitiesClosed, closureReason, facilitiesHeadline } from '@/components/home/facilityStatus';

const infoCards = [
  {
    title: 'About the pool area',
    summary:
      'James Square has a heated indoor residents’ pool area with an associated gym, sauna, changing and shower facilities.',
    details:
      'The pool area includes the heated indoor swimming pool, gym, sauna, changing rooms, showers, seating and plant room. This digital model is intended to help explain the general layout of the space.',
  },
  {
    title: 'Current repair position',
    summary: allFacilitiesClosed ? `${facilitiesHeadline} ${closureReason}` : facilitiesHeadline,
    details:
      'High humidity following the fault caused damage to parts of the pool area, including ceiling finishes that now require repair. Further surveys, assessments and repair works are being considered so the facilities can be reopened safely.',
  },
  {
    title: 'Purpose of this page',
    summary:
      'A shared visual reference for contractors, designers, surveyors and others involved in the pool project.',
    details:
      'This page gives contractors, designers, architects, surveyors and committee members a better understanding of the layout before visiting or reviewing the space in person. It is still in its early stages, so expect more information, images and updates over time.',
  },
];

export const metadata: Metadata = {
  title: 'James Square Pool 3D Models',
  description:
    'Interactive 3D model and photo scan of the James Square heated indoor pool, created to support repair and refurbishment discussions.',
  openGraph: {
    title: 'James Square Pool 3D Models',
    description:
      'Interactive 3D model and photo scan of the James Square heated indoor pool, created to support repair and refurbishment discussions.',
    images: [
      {
        url: '/images/pool/Pool-facing-south.png',
        width: 1301,
        height: 771,
        alt: 'James Square pool area preview',
      },
    ],
  },
};

const poolImages = [
  {
    src: '/images/pool/Pool-facing-south.png',
    alt: 'Pool area facing south',
    caption: 'Pool area facing south',
  },
  {
    src: '/images/pool/3Dimage-facing-north.jpg',
    alt: '3D pool model view facing north',
    caption: '3D model facing north',
  },
  {
    src: '/images/pool/01-entrance-hallway.jpeg',
    alt: 'Pool entrance hallway',
    caption: 'Entrance hallway',
  },
  {
    src: '/images/pool/03-gym-facing-south.jpeg',
    alt: 'Gym area facing south',
    caption: 'Gym area',
  },
  {
    src: '/images/pool/05-sauna-entrance-door.jpeg',
    alt: 'Sauna entrance door',
    caption: 'Sauna entrance',
  },
  {
    src: '/images/pool/08-ceiling-damage.jpeg',
    alt: 'Ceiling finishes requiring repair',
    caption: 'Ceiling repair area',
  },
];

export default function Pool3DPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-8 px-3 pb-6 sm:px-5 lg:pb-10">
      <PoolBuildHero />

      <section className="overflow-hidden rounded-[2rem] border border-sky-100 bg-gradient-to-br from-sky-50 via-white to-cyan-50 p-6 shadow-xl shadow-sky-950/5 dark:border-white/10 dark:from-slate-950 dark:via-slate-900 dark:to-cyan-950/40 sm:p-8 lg:p-10">
        <div className="max-w-4xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.28em] text-sky-700 dark:text-sky-300">
            Pool project reference
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
            James Square Pool 3D Models
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-700 dark:text-slate-200 sm:text-lg">
            Three interactive 3D references for the James Square heated indoor pool: a cleaned model for design discussions, a photo scan for source context, and a plant room scan for services and access review.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {['Clean model', 'Photo scan', 'Plant room'].map((label) => (
              <span key={label} className="rounded-full border border-sky-200 bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-sky-800 shadow-sm dark:border-sky-300/30 dark:bg-white/10 dark:text-sky-100">
                {label}
              </span>
            ))}
          </div>
          <div className="mt-6 inline-flex rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 shadow-sm dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-100">
            Pool currently closed pending repairs and further assessment.
          </div>
          <div className="mt-4">
            <Link
              href="/pool-safety"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 underline underline-offset-4 hover:text-sky-900 dark:text-sky-300 dark:hover:text-sky-100"
            >
              How the pool operates &amp; staying safe →
            </Link>
          </div>
        </div>
      </section>

      <section id="pool-interactive-model" aria-labelledby="pool-models-heading" className="scroll-mt-28 space-y-6 xl:-mx-16 2xl:-mx-28">
        <div className="max-w-4xl space-y-3 px-1 xl:px-16 2xl:px-28">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-700 dark:text-sky-300">
            Interactive sequence
          </p>
          <h2 id="pool-models-heading" className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            Start with the cleaned model, then compare the supporting scans.
          </h2>
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base sm:leading-7">
            The two scans below add context on the original capture, finishes, plant room, office and service areas.
          </p>
        </div>

        <PoolModelSequence />
      </section>

      <section aria-labelledby="pool-safety-cta-heading" className="scroll-mt-24">
        <Link
          href="/pool-safety"
          className="group relative flex flex-col gap-6 overflow-hidden rounded-[2rem] border border-sky-200/70 bg-gradient-to-br from-sky-50 via-white to-cyan-50 p-6 shadow-xl shadow-sky-950/5 transition hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:from-slate-950 dark:via-slate-900 dark:to-cyan-950/40 sm:flex-row sm:items-center sm:p-8 lg:p-10"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cyan-300/20 blur-3xl" />

          <div className="relative flex items-center gap-5">
            <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/30 transition group-hover:scale-105 sm:h-20 sm:w-20">
              <LifeBuoy className="h-8 w-8 sm:h-10 sm:w-10" />
            </span>
            <div className="relative hidden h-20 w-32 shrink-0 overflow-hidden rounded-2xl border border-white/60 shadow-lg md:block lg:h-24 lg:w-40">
              <Image
                src="/images/pool/Pool-facing-south.png"
                alt="The James Square swimming pool"
                fill
                sizes="160px"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
          </div>

          <div className="relative flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-700 dark:text-sky-300">
              Pool Safety Centre
            </p>
            <h2 id="pool-safety-cta-heading" className="mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Explore the Pool Safety Centre
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
              Learn how the James Square leisure facilities operate, view safety equipment, read emergency procedures,
              browse the pool gallery and access facility documentation.
            </p>
          </div>

          <div className="relative shrink-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white shadow-lg transition group-hover:gap-3 dark:bg-white dark:text-slate-950">
              Open Pool Safety Centre
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      </section>

      <section aria-labelledby="pool-details-heading" className="space-y-4">
        <h2 id="pool-details-heading" className="text-2xl font-bold text-slate-950 dark:text-white">
          Project information
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {infoCards.map((card) => (
            <details key={card.title} className="group rounded-3xl border border-slate-200 bg-white/85 p-5 shadow-lg shadow-slate-950/5 dark:border-white/10 dark:bg-slate-900/80">
              <summary className="cursor-pointer list-none">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-950 dark:text-white">{card.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{card.summary}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800 dark:border-sky-300/30 dark:bg-sky-300/10 dark:text-sky-100">
                    <span className="group-open:hidden">View more</span>
                    <span className="hidden group-open:inline">Hide details</span>
                  </span>
                </div>
              </summary>
              <p className="mt-4 border-t border-slate-200 pt-4 text-sm leading-6 text-slate-700 dark:border-white/10 dark:text-slate-200">
                {card.details}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="pool-gallery-heading" className="space-y-4 pb-4">
        <div className="max-w-3xl">
          <h2 id="pool-gallery-heading" className="text-2xl font-bold text-slate-950 dark:text-white">
            Pool image gallery
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Reference images are included for orientation and remain secondary to the interactive model.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {poolImages.map((image) => (
            <a key={image.src} href={image.src} target="_blank" rel="noreferrer" className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-950/5 transition hover:-translate-y-0.5 hover:shadow-xl dark:border-white/10 dark:bg-slate-900">
              <figure>
                <div className="relative aspect-[4/3] w-full bg-slate-100 dark:bg-slate-800">
                  <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw" loading="lazy" unoptimized className="object-cover transition duration-300 group-hover:scale-[1.03]" />
                </div>
                <figcaption className="px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200">{image.caption}</figcaption>
              </figure>
            </a>
          ))}
        </div>
      </section>

      <section aria-labelledby="pool-download-heading" className="border-t border-slate-200 pt-6 dark:border-white/10">
        <h2 id="pool-download-heading" className="sr-only">
          Download the 3D model
        </h2>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <a
            href="/images/pool/pool-area-3D-model.glb"
            download="james-square-pool-area-3d-model.glb"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 underline underline-offset-4 hover:text-sky-900 dark:text-sky-300 dark:hover:text-sky-100"
          >
            Download 3D model (.glb)
          </a>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Provided for designers, contractors and other interested parties to use in their own work. This model is still a work in progress — further improvements and updates will be added in due course.
          </p>
        </div>
      </section>
    </main>
  );
}
