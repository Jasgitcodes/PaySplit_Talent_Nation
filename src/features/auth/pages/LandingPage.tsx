import { Link } from 'react-router-dom';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import landingHeroImg from '../../../assets/landing-hero.png';

export function LandingPage() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-[#02060B] via-[#041421] to-[#07263D] flex flex-col justify-between text-white">
      {/* Ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(38,164,255,0.18),_transparent_62%)]"
      />

      {/* Top Navigation Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <Link to="/" className="focus:outline-none">
          <PaySplitLogo variant="brand" showWordmark />
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-white/75">
          <a href="#about" className="hover:text-white transition-colors">
            About PaySplit
          </a>
          <a href="#blog" className="hover:text-white transition-colors">
            Blog
          </a>
          <a href="#contact" className="hover:text-white transition-colors">
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="hidden sm:inline-flex items-center px-3.5 py-2 text-sm font-medium text-white/85 hover:text-white transition-colors"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 rounded-xl bg-[#26A4FF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1693EE] transition-colors shadow-sm"
          >
            <span>Get Started</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>
      </header>

      {/* Hero Headline + Visual */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-5 pt-8 sm:px-8 lg:px-12 lg:pt-14">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.12]">
            We automate salary partitions that ignite financial clarity.
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-[#26A4FF] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1693EE] transition-colors shadow-md"
            >
              <span>Get Started</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              Sign in to account
            </Link>
          </div>
        </div>

        {/* Hero PNG (App Store / Google Play badges + Laptop mockup) */}
        <div className="relative mt-6 flex w-full items-end justify-end">
          <img
            src={landingHeroImg}
            alt="PaySplit dashboard preview on laptop with mobile app store badges"
            className="w-full max-w-6xl object-contain object-bottom select-none pointer-events-none"
          />
        </div>
      </main>
    </div>
  );
}
