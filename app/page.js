import Link from 'next/link';
import Button from '@/components/ui/Button';
import Reveal from '@/components/Reveal';
import ServiceabilityChecker from '@/components/ServiceabilityChecker';
import CatalogProductImage from '@/components/CatalogProductImage';

export const metadata = {
  title: 'DoodhWala - Fresh Cow Milk Delivery in Punjab',
  description:
    'Pure Desi and A2 Gir cow milk delivered raw and chilled to your door every morning in Fatehgarh Sahib, Mandi Gobindgarh and Amloh.',
};

function MilkBottleArtwork() {
  return (
    <div className="dw-hero-art" aria-label="Illustration of a chilled glass milk bottle">
      <div className="dw-bottle-stage" aria-hidden="true">
        <span className="dw-bottle-spot dw-bottle-spot--one" />
        <span className="dw-bottle-spot dw-bottle-spot--two" />
        <svg className="dw-bottle-svg" viewBox="0 0 340 440" role="img" aria-label="Glass bottle of fresh milk">
          <defs>
            <linearGradient id="glass" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#fffef8" stopOpacity=".96" />
              <stop offset=".52" stopColor="#f7f3e8" stopOpacity=".88" />
              <stop offset="1" stopColor="#d9e1d1" stopOpacity=".98" />
            </linearGradient>
            <linearGradient id="milk" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#fffef8" />
              <stop offset="1" stopColor="#e8e8d9" />
            </linearGradient>
          </defs>
          <ellipse cx="172" cy="405" rx="98" ry="16" fill="#111710" opacity=".19" />
          <path d="M130 34h80v50c0 16 7 30 22 44 24 23 38 54 38 91v135c0 20-16 36-36 36H106c-20 0-36-16-36-36V219c0-37 14-68 38-91 15-14 22-28 22-44V34Z" fill="url(#glass)" stroke="#fdfcf6" strokeWidth="8" />
          <path d="M87 224c36-12 66 13 101 2 27-9 49-9 82 1v127c0 13-11 24-24 24H111c-13 0-24-11-24-24V224Z" fill="url(#milk)" />
          <path d="M130 34h80v50c0 16 7 30 22 44 24 23 38 54 38 91v135c0 20-16 36-36 36H106c-20 0-36-16-36-36V219c0-37 14-68 38-91 15-14 22-28 22-44V34Z" fill="none" stroke="#fff" strokeWidth="5" opacity=".9" />
          <rect x="126" y="24" width="88" height="27" rx="7" fill="#243b24" />
          <rect x="137" y="5" width="66" height="24" rx="6" fill="#426a3b" />
          <path d="M102 186c7-41 31-57 54-81" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="9" opacity=".72" />
          <rect x="106" y="245" width="148" height="81" rx="11" fill="#243b24" />
          <text x="180" y="278" fill="#fbfaf6" fontFamily="Georgia, serif" fontSize="22" fontWeight="700" textAnchor="middle">DOODHWALA</text>
          <text x="180" y="301" fill="#dfe8d9" fontFamily="Arial, sans-serif" fontSize="10" letterSpacing="2" textAnchor="middle">FRESH EVERY MORNING</text>
        </svg>
        <div className="dw-hero-note">
          <strong>Fresh from the farm</strong>
          Chilled to 4°C and delivered in glass bottles before 7:00 AM.
        </div>
        <div className="dw-art-stamp"><span>Punjab</span><strong>Farm<br />to door</strong></div>
      </div>
    </div>
  );
}

const pillars = [
  {
    number: '01',
    title: 'Set your own rhythm',
    copy: 'Plan each day in 0.5 L steps—from a quiet weekday breakfast to a full family table on Sunday.',
  },
  {
    number: '02',
    title: 'Pause when life moves',
    copy: 'Set a date range when you are away, or resume early. Paused days are never billed.',
  },
  {
    number: '03',
    title: 'Know every rupee',
    copy: 'Your prepaid wallet shows each delivery deduction, your balance, and an estimate of days remaining.',
  },
];

export default function HomePage() {
  return (
    <div className="dw-public-page">
      <section className="dw-home-hero">
        <div className="dw-page-wrap grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <Reveal className="lg:col-span-7 dw-hero-copy">
            <span className="dw-eyebrow">Punjab dairy, delivered daily</span>
          <div className="dw-delivery-note"><span /> Cow milk subscriptions with a flexible weekly plan</div>
            <h1 className="dw-hero-title">A better kind of <em>milk</em> for your morning.</h1>
            <p className="dw-hero-description">
              Compare the milk products listed by the dairy, plan a quantity for each day, and manage your schedule and account from one place.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/register"><Button size="lg">Start your subscription <span aria-hidden="true">↗</span></Button></Link>
              <Link href="/plans"><Button size="lg" variant="secondary">Explore milk rates</Button></Link>
            </div>

            <div className="dw-trust-row" aria-label="Delivery and service details">
              <div><strong>7</strong><span>Days in your<br />weekly planner</span></div>
              <div><strong>10<span>PM</span></strong><span>Nightly cutoff to<br />pause or edit</span></div>
              <div><strong>₹100</strong><span>Minimum wallet<br />top-up</span></div>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={120}>
            <MilkBottleArtwork />
          </Reveal>
        </div>
      </section>

      <div className="dw-scroll-top" aria-hidden="true">
        <span>Daily quantity planner</span><b>✳</b><span>Pause eligible dates</span><b>✳</b><span>Review wallet entries</span><b>✳</b><span>Manage deliveries</span>
      </div>

      <section className="dw-feature-section">
        <div className="dw-page-wrap">
          <Reveal className="dw-section-heading">
            <div><span className="dw-eyebrow">Designed around real life</span><h2 className="dw-section-title">Good milk.<br /><em>On your terms.</em></h2></div>
            <p>No locked contracts. Your daily volume stays in your hands, with clear delivery and wallet details whenever you need them.</p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5">
            {pillars.map((pillar, index) => (
              <Reveal key={pillar.number} delay={index * 90}>
                <article className="dw-feature-card">
                  <span className="dw-feature-number">{pillar.number} <i>—</i> DOODHWALA DAILY</span>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.copy}</p>
                  <span className="dw-feature-mark" aria-hidden="true">✳</span>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="dw-routine-section">
        <div className="dw-page-wrap">
          <Reveal className="dw-section-heading">
            <div><span className="dw-eyebrow">More from the dairy</span><h2 className="dw-section-title">Beyond the daily<br /><em>bottle.</em></h2></div>
            <p>Browse milk plans and separately managed ghee, paneer and drinking-water options in one clear catalog.</p>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5">
            {[
              { number: '01', title: 'Milk subscriptions', copy: 'Compare active milk varieties and their current per-litre rates.', href: '/plans', action: 'Explore milk plans', image: 'milk-desi' },
              { number: '02', title: 'Ghee & paneer', copy: 'See the pack sizes and prices published by the dairy.', href: '/products#ghee-paneer', action: 'Browse dairy products', image: 'ghee' },
              { number: '03', title: 'Drinking water', copy: 'Check available container sizes and delivery rates.', href: '/products#water', action: 'View water options', image: 'water' },
            ].map((item) => (
              <Reveal key={item.number}>
                <article className="dw-feature-card dw-catalog-feature">
                  <CatalogProductImage kind={item.image} alt={item.title} className="dw-catalog-card-image" aspectRatio="16 / 10" />
                  <span className="dw-feature-number">{item.number} <i>—</i> DAIRY CATALOG</span>
                  <h3>{item.title}</h3>
                  <p>{item.copy}</p>
                  <Link className="mt-5 inline-flex text-sm font-semibold text-green-deep underline" href={item.href}>{item.action} ↗</Link>
                  <span className="dw-feature-mark" aria-hidden="true">✳</span>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link className="inline-flex items-center gap-2 text-sm font-semibold text-green-deep underline" href="/products">View the full dairy catalog <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>

      <section className="dw-routine-section">
        <div className="dw-page-wrap grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <Reveal className="lg:col-span-4">
            <span className="dw-eyebrow">A simple daily routine</span>
            <h2 className="dw-section-title mt-4">Plan your milk<br />around <em>home.</em></h2>
            <p className="mt-4 text-sm leading-7 text-gray-600">Choose a listed variety, set daily quantities, and review your delivery schedule in one account.</p>
          </Reveal>
          <Reveal className="lg:col-span-8 dw-routine-list" delay={100}>
            <div><span>01 <small>PLAN</small></span><section><h3>Choose a milk variety</h3><p>Compare the active milk products and their current prices.</p></section></div>
            <div><span>02 <small>SET</small></span><section><h3>Set daily quantities</h3><p>Use the weekly planner to adjust the amount for each day.</p></section></div>
            <div><span>03 <small>MANAGE</small></span><section><h3>Review your schedule</h3><p>Check upcoming dates, account activity and delivery status in your dashboard.</p></section></div>
            <aside><strong>Need a break?</strong> Set a pause or skip an eligible date using your delivery calendar.</aside>
          </Reveal>
        </div>
      </section>

      <section className="dw-testimonials-section">
        <div className="dw-page-wrap">
          <Reveal className="dw-section-heading">
            <div><span className="dw-eyebrow">Made for clear choices</span><h2 className="dw-section-title">Know your plan.<br /><em>Keep it flexible.</em></h2></div>
            <p>Compare listed products, set a weekly quantity plan, and review the records saved in your account.</p>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5">
            <Reveal>
              <article className="dw-quote-card"><span className="dw-eyebrow">Customer tools</span><h3 className="mt-3 font-serif text-2xl text-gray-900">Plan by the day</h3><p className="mt-3 text-sm leading-7 text-gray-600">The planner keeps each weekday quantity visible and estimates the plan cost from the active milk price.</p><Link className="mt-5 inline-flex text-sm font-semibold text-green-deep underline" href="/plans">Compare milk plans</Link></article>
            </Reveal>
            <Reveal delay={100}>
              <article className="dw-quote-card"><span className="dw-eyebrow">Account tools</span><h3 className="mt-3 font-serif text-2xl text-gray-900">Manage your routine</h3><p className="mt-3 text-sm leading-7 text-gray-600">Pause eligible deliveries, review wallet entries and request reusable bottle collections from your dashboard.</p><Link className="mt-5 inline-flex text-sm font-semibold text-green-deep underline" href="/how-it-works">See how it works</Link></article>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="dw-page-wrap py-4 sm:py-8"><ServiceabilityChecker /></section>

      <Reveal className="dw-page-wrap">
        <section className="dw-bottom-cta">
          <div><span className="dw-eyebrow">Make tomorrow a little fresher</span><h2>Bring the farm<br />closer to home.</h2></div>
          <Link href="/register"><Button size="lg" variant="secondary">Choose your milk <span aria-hidden="true">↗</span></Button></Link>
        </section>
      </Reveal>
    </div>
  );
}

