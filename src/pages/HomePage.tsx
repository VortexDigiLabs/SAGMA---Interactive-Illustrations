import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PlayCircle } from 'lucide-react';

export function HomePage() {
  const [videoError, setVideoError] = useState(false);

  return (
    <main>
      {/* Monumental Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[#D8E1DB] bg-[#F6F7F4]">
        <div className="mx-auto max-w-7xl px-6 pt-14 pb-16 sm:pt-20 sm:pb-24">
          <div className="max-w-4xl">
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#0D1B14] sm:text-6xl lg:text-[4.25rem] leading-[1.03]">
              Learn Southern African grain milling from the inside out.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#475A50]">
              Explore interactive machinery cutaways, follow live wheat and White Maize separation physics, and earn verified SAGMA specialist badges.
            </p>
            <div className="mt-8">
              <Link
                to="/directory"
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#005A32] px-7 py-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#004626]"
              >
                <span>Enter mill directory</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Wide Full-Bleed Architectural Mill Stage */}
          <div className="mt-12 overflow-hidden rounded-2xl border border-[#D8E1DB] bg-white shadow-sm">
            <img
              src="/images/hero_mill_wide.png"
              alt="Modern South African wheat and White Maize grain mill interior"
              className="aspect-[21/9] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Welcome Video & Portal Overview */}
      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-display text-3xl font-bold text-[#0D1B14]">
              Watch the virtual mill welcome briefing.
            </h2>
            <p className="text-base leading-relaxed text-[#475A50]">
              Before stepping into Flow Zone 1, watch how our interactive cutaway modules connect directly to your SAGMA Wheat and Maize Milling study manuals.
            </p>
            <div className="pt-2">
              <Link
                to="/machine/dry-destoner-w3-dia14"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#005A32] hover:text-[#004626] transition-colors duration-150"
              >
                <span>Open the Dry Destoner cutaway</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[#D8E1DB] bg-white shadow-sm">
            {!videoError ? (
              <video
                controls
                playsInline
                preload="metadata"
                onError={() => setVideoError(true)}
                className="aspect-video w-full bg-[#0D1B14] object-cover"
              >
                <source src="/media/welcome_intro.mp4" type="video/mp4" />
              </video>
            ) : (
              <div className="flex aspect-video w-full flex-col items-center justify-center bg-[#EDF2EE] p-8 text-center">
                <PlayCircle className="h-12 w-12 text-[#005A32]" />
                <p className="mt-3 text-sm font-semibold text-[#0D1B14]">
                  Welcome briefing video ready at public/media/welcome_intro.mp4
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
