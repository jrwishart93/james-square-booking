'use client';

import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Building2, CalendarDays, ChevronDown, KeyRound, MapPin, MessageCircle, Smartphone, Sparkles, Trash2, Waves } from 'lucide-react';
import ResidentWhatsAppGate from '@/components/community/ResidentWhatsAppGate';
import { allFacilitiesClosed, bookingEnabled, facilitiesHeadline, facilitiesPageLinkLabel, facilityStatuses } from '@/components/home/facilityStatus';
import { formatMeetingDate, formatMeetingTime24, upcomingMeetings, type CommitteeMeeting } from '@/lib/committeeMeetingDates';
import { useDayToNight } from '@/components/home/useDayToNight';
import { useScrollReveal } from '@/components/home/useScrollReveal';
import styles from './HomePage.module.css';

const JamesSquareViewer = dynamic(() => import('@/components/JamesSquareViewer'), {
  ssr: false,
  loading: () => <div className={styles.viewerLoading} role="status">Opening the interactive viewer…</div>,
});

const usefulLinks = [
  { title: 'Access and parking', body: 'Fobs, entrances and parking spaces.', href: '/local#parking', icon: KeyRound },
  { title: 'Bins and recycling', body: 'Collections and bulky item disposal.', href: '/local#bins', icon: Trash2 },
  { title: 'Cleaning', body: 'The shared stair cleaning schedule.', href: '/cleaning', icon: Sparkles },
  { title: 'Your factor', body: 'Report a repair or contact Myreside.', href: '/myreside', icon: Building2 },
];

function FacilitiesStatus() {
  return (
    <section className={styles.status} aria-labelledby="facilities-status-heading">
      <div className={styles.statusIntro}>
        <Waves size={20} aria-hidden="true" />
        <div>
          <h2 id="facilities-status-heading">Shared facilities</h2>
          <p>{allFacilitiesClosed ? 'Currently closed. No reopening date confirmed.' : facilitiesHeadline}</p>
        </div>
      </div>
      <ul className={styles.statusList} aria-label="Facility status">
        {facilityStatuses.map(facility => (
          <li key={facility.key}>
            <span>{facility.shortName === 'pool' ? 'Pool' : facility.name}</span>
            <strong data-open={facility.open}>{facility.open ? 'Open' : 'Closed'}</strong>
            {!facility.open && facility.expectedReopen ? <span>Expected {facility.expectedReopen}</span> : null}
          </li>
        ))}
      </ul>
      <Link href="/book" className={styles.statusLink} aria-label={facilitiesPageLinkLabel}>
        {bookingEnabled ? 'Book a facility' : 'Details'} <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </section>
  );
}

/** Brief homepage highlights; the full, dated correspondence summary lives on /updates. */
function LatestUpdates() {
  return (
    <section className={styles.section} aria-labelledby="community-updates-heading" id="pool-safety-review">
      <header className={styles.sectionHeader} data-reveal>
        <p className={styles.date}>Committee update · <time dateTime="2027-01-01">1 January 2027</time></p>
        <h2 id="community-updates-heading">What’s happening at James Square</h2>
        <p>The important points from December’s committee correspondence.</p>
      </header>
      <div className={styles.newsGrid}>
        <article className={styles.poolStory} data-reveal>
          <div className={styles.poolPhoto}>
            <Image src="/images/pool-updates/poolfromcorner.webp" alt="James Square’s swimming pool, currently closed" fill sizes="(min-width: 1024px) 680px, (min-width: 768px) 60vw, 100vw" className={styles.cover} />
          </div>
          <div className={styles.storyBody}>
            <h3>Progress on the pool dehumidifier</h3>
            <p>The £1,100 Calorex repair has committee approval, subject to confirmation of VAT, costs against the earlier call-out and contractor availability.</p>
            <p className={styles.storyNote}>A repair appointment and reopening date are still to be confirmed.</p>
            <Link href="/updates#pool-safety-review" className={styles.textLink}>Read the full update <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </article>
        <article className={styles.surveyStory} data-reveal aria-labelledby="survey-heading">
          <CalendarDays size={24} strokeWidth={1.5} aria-hidden="true" />
          <h3 id="survey-heading">Building survey contribution</h3>
          <p>Myreside’s December notice requested approximately £40 per property towards the survey itself.</p>
          <div className={styles.paymentDate}>
            <span>Requested payment date</span>
            <time dateTime="2027-01-07">7 January <span>2027</span></time>
          </div>
          <p className={styles.surveyNote}>To pay, <a href="tel:+441314663001">call Myreside</a> or use the <a href="https://portal.myreside-management.co.uk/" target="_blank" rel="noopener noreferrer">Myreside owner portal</a>.</p>
          <p className={styles.surveyNote}>Check your individual notice for the exact amount. The repair figures in the reports are budget estimates, not an agreed programme of works.</p>
          <Link href="/updates#survey-update-heading" className={styles.textLink}>Survey details <ArrowRight size={17} aria-hidden="true" /></Link>
        </article>
      </div>
      <div className={styles.newsNotes}>
        <article data-reveal>
          <h3>Pool drainage</h3>
          <p>Scottish Water has advised that formal Trade Effluent Consent is not required. Drainage still needs coordination and authorisation.</p>
          <Link href="/updates#drainage-heading" className={styles.textLink}>Drainage update <ArrowRight size={16} aria-hidden="true" /></Link>
        </article>
        <article id="fior-info" data-reveal>
          <h3>Further funds received from Fior</h3>
          <p>Myreside has confirmed receipt into the sinking fund. The amounts are still being confirmed, so please wait for Myreside’s correspondence.</p>
          <Link href="/fior-info" className={styles.textLink}>Fior information <ArrowRight size={16} aria-hidden="true" /></Link>
        </article>
      </div>
    </section>
  );
}

function LivingHere() {
  return (
    <section id="living-here" className={styles.section} aria-labelledby="living-heading">
      <header className={styles.sectionHeader} data-reveal>
        <h2 id="living-heading">The everyday essentials</h2>
        <p>A quick way to find what you need.</p>
      </header>
      <div className={styles.contact} data-reveal>
        <div>
          <h3>Something wrong in the building?</h3>
          <p>Contact Myreside Management, the property factor for James Square. In danger, call 999 first.</p>
        </div>
        <ul>
          <li><span>Urgent, day or night</span><a href="tel:+441314663001">0131 466 3001</a><span>then press 1</span></li>
          <li><span>Everything else</span><a href="mailto:info@myreside-management.co.uk">info@myreside-management.co.uk</a></li>
        </ul>
      </div>
      <div className={styles.essentials}>
        {usefulLinks.map(({ title, body, href, icon: Icon }) => (
          <Link key={href} href={href} className={styles.essential} data-reveal>
            <Icon size={22} strokeWidth={1.5} aria-hidden="true" />
            <h3>{title}</h3><p>{body}</p>
            <ArrowRight className={styles.linkArrow} size={18} aria-hidden="true" />
          </Link>
        ))}
      </div>
      <Link href="/owners" className={styles.ownersDoor} data-reveal>
        <div><h3>Own a property here?</h3><p>Surveys, committee papers, finances and owner decisions.</p></div>
        <span>Owners’ area <ArrowRight size={18} aria-hidden="true" /></span>
      </Link>
    </section>
  );
}

function Community() {
  const [meetings, setMeetings] = useState<CommitteeMeeting[] | null>(null);
  useEffect(() => {
    const update = () => setMeetings(upcomingMeetings());
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const next = meetings?.[0];
  return (
    <section className={styles.section} aria-labelledby="community-heading">
      <header className={styles.sectionHeader} data-reveal>
        <h2 id="community-heading">Life at James Square</h2>
        <p>Keep in touch with neighbours and get involved.</p>
      </header>
      <div className={styles.communityGrid}>
        <article id="community-whatsapp" className={styles.whatsApp} data-reveal aria-labelledby="whatsapp-heading">
          <MessageCircle size={28} strokeWidth={1.5} aria-hidden="true" />
          <h3 id="whatsapp-heading">Join your neighbours on WhatsApp</h3>
          <p>The James Square WhatsApp group is open to owners and residents. Ask a question, share something useful or say hello.</p>
          <div className={styles.whatsAppGate}><ResidentWhatsAppGate group="community" ctaLabel="Join the community group" groupName="the James Square Community WhatsApp group" /></div>
          <details className={styles.groupDetails}>
            <summary>About the group <ChevronDown size={16} aria-hidden="true" /></summary>
            <p>Joining is optional. Group members may see one another’s phone numbers. The residents’ group is separate from the committee group. Report urgent maintenance to Myreside rather than WhatsApp.</p>
          </details>
        </article>
        <div className={styles.communityLinks}>
          <article id="committee-meetings" data-reveal>
            <h3>Committee meetings</h3>
            <p>{meetings === null ? 'Checking upcoming meeting dates…' : next ? `${formatMeetingDate(next)}, ${formatMeetingTime24(next)} (UK time).` : 'The next date will be published once agreed. Meetings usually start at 18:15, in the Conservatory and on Microsoft Teams. Owners are welcome to register their interest in attending.'}</p>
            <Link href="/committee-meeting" className={styles.textLink}>Meetings and minutes <ArrowRight size={17} aria-hidden="true" /></Link>
          </article>
          <article data-reveal>
            <h3>Message board</h3>
            <p>Ask the wider community a question or share news with the building.</p>
            <Link href="/message-board" className={styles.textLink}>Open the message board <ArrowRight size={17} aria-hidden="true" /></Link>
          </article>
          <article id="gym-proposal" data-reveal>
            <h3>The gym proposal</h3>
            <p>See the proposal to reuse existing equipment in the former committee room beneath Block 45. It remains at the planning stage.</p>
            <Link href="/gym-area" className={styles.textLink}>View the proposal <ArrowRight size={17} aria-hidden="true" /></Link>
          </article>
        </div>
      </div>
    </section>
  );
}

function Explore() {
  const [open, setOpen] = useState(false);
  return (
    <section className={styles.section} aria-labelledby="explore-heading">
      <header className={styles.sectionHeader} data-reveal>
        <h2 id="explore-heading">Take a look around</h2>
        <p>Our buildings, gardens and neighbourhood in Edinburgh’s Dalry.</p>
      </header>
      <div className={styles.gardenPhoto}>
        <Image src="/images/home-photos/05-bench.png" alt="A bench and planting in the James Square communal garden" fill sizes="(min-width: 1152px) 1104px, 100vw" className={styles.cover} />
      </div>
      <div className={styles.exploreInfo}>
        <div id="home-model-title" data-reveal>
          <Building2 size={25} strokeWidth={1.5} aria-hidden="true" />
          <h3>Explore James Square in 3D</h3>
          <p>See how the development fits together, with an interactive model you can rotate and explore.</p>
          <button type="button" className={styles.button} aria-expanded={open} aria-controls="home-model-viewer" onClick={() => setOpen(value => !value)}>{open ? 'Close 3D viewer' : 'Open 3D viewer'} <ArrowRight size={17} aria-hidden="true" /></button>
        </div>
        <div data-reveal>
          <MapPin size={25} strokeWidth={1.5} aria-hidden="true" />
          <h3>Around Dalry</h3>
          <p>Local shops, food and useful places within a short walk.</p>
          <Link href="/local#around" className={styles.secondaryButton}>See what’s nearby <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </div>
      <div id="home-model-viewer" className={open ? styles.viewer : undefined}>{open ? <JamesSquareViewer /> : null}</div>
      <p className={styles.photoInvite}>Have a photo of James Square to share? <a href="mailto:contact@james-square.com">Send it to us.</a></p>
    </section>
  );
}

function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);
  useDayToNight(heroRef);
  return (
    <div className={styles.hero} ref={heroRef}>
      <div className={styles.heroStage}>
        <div className={styles.heroScene}>
          <Image src="/images/buildingimages/Day-drone-js.png" alt="Aerial view of James Square and its garden, with Edinburgh Castle on the skyline" fill priority sizes="(max-width: 767px) 170vw, 100vw" className={styles.cover} />
          <div className={styles.heroDusk} aria-hidden="true" />
          <div className={styles.heroNight} aria-hidden="true">
            <Image src="/images/buildingimages/Night-drone-js.png" alt="" fill loading="eager" fetchPriority="low" sizes="(max-width: 767px) 170vw, 100vw" className={styles.cover} />
          </div>
        </div>
        <section className={styles.heroCopy} aria-labelledby="home-heading">
          <p className={styles.heroEyebrow}>Residents’ community · Edinburgh</p>
          <h1 id="home-heading">James Square</h1>
          <p className={styles.heroDescription}>Your home for building updates, everyday information and life at James Square.</p>
          <div className={styles.heroActions}>
            <a href="#pool-safety-review" className={styles.heroPrimary}>Latest updates <ArrowDown size={17} aria-hidden="true" /></a>
            <a href="#living-here" className={styles.heroSecondary}>Living here</a>
          </div>
        </section>
        <div className={styles.heroFoot}>
          <div className={styles.scrollCue} aria-hidden="true"><span>Keep scrolling</span><i /></div>
          <FacilitiesStatus />
        </div>
      </div>
    </div>
  );
}

export default function HomePageClient() {
  const pageRef = useRef<HTMLDivElement>(null);
  useScrollReveal(pageRef);
  return (
    <div className={styles.page} ref={pageRef}>
      <Hero />
      <LatestUpdates />
      <LivingHere />
      <Community />
      <Explore />
      <section className={styles.bottomLinks} aria-label="More from James Square">
        <Link href="/updates" data-reveal><span>Earlier notices</span><p>Previous updates and building announcements.</p><ArrowRight size={19} aria-hidden="true" /></Link>
        <Link href="/how-to-app" data-reveal><Smartphone size={22} strokeWidth={1.5} aria-hidden="true" /><div><span>Keep James Square handy</span><p>Add the website to your phone’s home screen.</p></div><ArrowRight size={19} aria-hidden="true" /></Link>
      </section>
      <section className={styles.newHere} aria-labelledby="new-to-js-heading">
        <h2 id="new-to-js-heading">New to James Square?</h2>
        <p>We’re a residential development on Caledonian Crescent in Dalry, Edinburgh. Myreside Management is our property factor.</p>
        <Link href="/local" className={styles.textLink}>About living here <ArrowRight size={17} aria-hidden="true" /></Link>
      </section>
    </div>
  );
}
