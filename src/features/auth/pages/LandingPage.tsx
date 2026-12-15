import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Landmark,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Wallet,
  Zap,
} from 'lucide-react';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import landingHeroImg from '../../../assets/landing-hero.webp';
import landingHeroSmallImg from '../../../assets/landing-hero-640.webp';

const SUPPORT_EMAIL: string | undefined = import.meta.env.VITE_SUPPORT_EMAIL || undefined;

const FEATURES = [
  {
    icon: SlidersHorizontal,
    title: 'Split rules',
    body: 'Decide once how every salary is shared: a fixed amount or a percentage for each destination, executed in your chosen priority order.',
  },
  {
    icon: Wallet,
    title: 'Savings wallets',
    body: 'Ring-fence money for rent, emergencies or a target goal inside dedicated wallets, and watch each balance grow every payday.',
  },
  {
    icon: Send,
    title: 'Beneficiaries',
    body: 'Send support to family and pay recurring bills automatically to saved external bank accounts, straight from your salary.',
  },
];

const HIGHLIGHTS = [
  { icon: Landmark, label: 'Dedicated Virtual Salary Account' },
  { icon: Zap, label: 'Instant Payday Execution' },
  { icon: BellRing, label: 'Real-Time Split Alerts' },
  { icon: ShieldCheck, label: 'KYC & Biometric Protection' },
];

const STEPS = [
  {
    step: '01',
    icon: Landmark,
    title: 'Verify & get your salary account',
    description:
      'Create your PaySplit account, complete quick identity verification, and receive a dedicated virtual bank account to receive your salary.',
  },
  {
    step: '02',
    icon: SlidersHorizontal,
    title: 'Create wallets, beneficiaries & rules',
    description:
      'Organize internal wallets for savings or bills, save external bank beneficiaries, and set fixed or percentage split rules by priority.',
  },
  {
    step: '03',
    icon: CheckCircle2,
    title: 'Relax while payday runs itself',
    description:
      'Every time your salary arrives, PaySplit automatically partitions and transfers your funds—giving you clarity before you spend.',
  },
];

/**
 * The hero image (1024×569, transparent background) contains the headline, the store badges
 * and the laptop, so it spans the full width under the nav. On phones it is enlarged so the
 * headline stays readable, and the laptop is cropped on the right.
 */
export function LandingPage() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0A0A0B] text-white">
      {/* Blue glow, bottom-left */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_0%_100%,rgba(30,110,190,0.45),transparent_70%),linear-gradient(to_bottom,#111113_0%,#050506_60%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        <header className="flex items-center justify-between gap-3 px-5 py-5 sm:px-8 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-12 lg:py-[22px]">
          <Link to="/" aria-label="Paysplit home" className="flex w-fit shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-light">
            <PaySplitLogo variant="brand" showWordmark size={24} className="gap-2" wordmarkClassName="text-[15px] font-medium tracking-normal" />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-9 text-[15px] text-white md:flex">
            <a href="#about" className="rounded transition-colors hover:text-white/70">About PaySplit</a>
            <a href="#how-it-works" className="rounded transition-colors hover:text-white/70">How It Works</a>
            <a href="#contact" className="rounded transition-colors hover:text-white/70">Contact</a>
          </nav>

          <div className="flex items-center justify-end gap-3 sm:gap-7">
            <Link to="/login" className="inline-flex items-center gap-2 text-sm text-white transition-colors hover:text-white/70">
              Login <span className="hidden sm:inline-flex"><ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
            </Link>
            <Link
              to="/signup"
              className="inline-flex h-11 items-center gap-2 shrink-0 rounded-xl bg-brand-light px-3.5 text-sm text-white transition-colors hover:bg-brand-light-hover sm:h-[52px] sm:px-[15px]"
            >
              Get Started <span className="hidden sm:inline-flex"><ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
            </Link>
          </div>
        </header>

        <main className="relative pt-12 sm:pt-0">
          {/* The headline is part of the hero image; this copy is for screen readers and search engines. */}
          <h1 className="sr-only">We automate salary partitions that ignite financial clarity.</h1>
          <img
            src={landingHeroImg}
            srcSet={`${landingHeroSmallImg} 640w, ${landingHeroImg} 1024w`}
            sizes="(min-width: 640px) 100vw, 175vw"
            alt="PaySplit dashboard on a laptop, with App Store and Google Play download badges"
            width={1024}
            height={569}
            fetchPriority="high"
            decoding="async"
            draggable={false}
            className="block h-auto w-[175%] max-w-none select-none sm:w-full"
          />

          {/* About Section */}
          <section id="about" aria-labelledby="about-title" className="scroll-mt-6 px-5 pb-20 pt-20 sm:px-8 lg:px-12">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center rounded-full border border-brand-light/30 bg-brand-light/10 px-3 py-1 text-xs font-medium tracking-wide text-brand-light">
                  About PaySplit
                </span>
                <h2 id="about-title" className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
                  Your salary, split the moment it lands
                </h2>
                <p className="mt-4 text-base leading-relaxed text-white/70 sm:text-lg">
                  PaySplit gives you a dedicated salary account. When your pay arrives, your split rules run
                  automatically: savings are set aside, bills are paid and the people you support are sent their
                  share, before you have a chance to spend it.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap lg:max-w-md lg:justify-end">
                {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-white/80"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-brand-light" aria-hidden="true" />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <ul className="mt-12 grid gap-5 sm:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, body }) => (
                <li
                  key={title}
                  className="group rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 transition-colors hover:border-brand-light/40"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-light/25 bg-brand-light/10 text-brand-light transition-transform group-hover:scale-105">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/70">{body}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* How It Works Section */}
          <section id="how-it-works" aria-labelledby="how-it-works-title" className="scroll-mt-6 border-t border-white/10 px-5 py-20 sm:px-8 lg:px-12">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-medium tracking-wide text-white/80">
                How It Works
              </span>
              <h2 id="how-it-works-title" className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Three steps from payday to financial clarity
              </h2>
              <p className="mt-3 text-base text-white/70 sm:text-lg">
                Set up your destinations once and let every future salary distribute itself automatically.
              </p>
            </div>

            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {STEPS.map(({ step, icon: Icon, title, description }) => (
                <li
                  key={step}
                  className="relative flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold tracking-widest text-brand-light">
                        STEP {step}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-white/85">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </div>
                    <h3 className="mt-6 text-xl font-semibold tracking-tight">{title}</h3>
                    <p className="mt-2.5 text-sm leading-6 text-white/70">{description}</p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Bottom CTA Card */}
            <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-brand-light/25 bg-[radial-gradient(ellipse_80%_100%_at_100%_0%,rgba(38,164,255,0.18),transparent_65%),rgba(255,255,255,0.03)] p-7 sm:flex-row sm:items-center sm:p-10">
              <div className="max-w-xl">
                <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Ready to automate your next payday?
                </h3>
                <p className="mt-2 text-sm text-white/70 sm:text-base">
                  Join PaySplit and turn every paycheck into an effortless, disciplined financial plan.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/signup"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-light px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-light-hover"
                >
                  Get Started <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex h-12 items-center rounded-xl border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.08]"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </section>
        </main>

        <footer
          id="contact"
          className="flex flex-col gap-3 border-t border-white/10 px-5 py-8 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12"
        >
          <p>© {new Date().getFullYear()} PaySplit. All rights reserved.</p>
          {SUPPORT_EMAIL ? (
            <p>
              Questions? Contact us at{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium text-white underline underline-offset-4 hover:text-white/80">
                {SUPPORT_EMAIL}
              </a>
            </p>
          ) : (
            <Link to="/signup" className="font-medium text-white underline underline-offset-4 hover:text-white/80">
              Create your PaySplit account
            </Link>
          )}
        </footer>
      </div>
    </div>
  );
}
