import { ArrowRight, PhoneCall, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { SupportLanguage } from '../shared/types.ts';

interface HeroSectionProps {
  language: SupportLanguage;
  onLanguageChange: (language: SupportLanguage) => void;
  largeText: boolean;
  onToggleLargeText: () => void;
  onStartGuidance: () => void;
}

const LANGUAGE_OPTIONS: ReadonlyArray<{ id: SupportLanguage; label: string }> = [
  { id: 'english', label: 'English' },
  { id: 'hindi_roman', label: 'Hinglish' },
  { id: 'hindi_devanagari', label: 'हिन्दी' },
];

export function HeroSection({
  language,
  onLanguageChange,
  largeText,
  onToggleLargeText,
  onStartGuidance,
}: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="top" className="border-b border-stone-200 bg-[#faf8f4]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8c4a19]">
                Armed Forces Family Welfare · Serving · Veterans · Veer Naris
              </p>

              <h1 className="mt-4 max-w-2xl font-display text-4xl font-semibold leading-[1.12] tracking-tight text-[#1a1f1b] sm:text-5xl [text-wrap:balance]">
                Clear guidance and steady support for every military family.
              </h1>

              <p className="mt-5 max-w-prose text-base leading-relaxed text-stone-700">
                Navigate SPARSH pensions, ECHS medical referrals, children’s education scholarships,
                and official grievance applications in plain language—designed for spouses,
                veterans, Veer Naris, and elderly parents.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onStartGuidance}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1d4e3e] px-6 py-3 text-sm font-semibold text-white hover:bg-[#163d30] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start AI Guidance</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href="#helplines-checklist"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-[#1a1f1b] hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0"
                >
                  <PhoneCall className="h-4 w-4 text-[#8c4a19]" aria-hidden="true" />
                  <span>24×7 Helplines</span>
                </a>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-5">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Preferred response language">
                <span className="text-xs font-medium text-stone-600 mr-1">Language:</span>
                <div className="inline-flex rounded-lg border border-stone-200 bg-[#f3efe6] p-1">
                  {LANGUAGE_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onLanguageChange(option.id)}
                      aria-pressed={language === option.id}
                      className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        language === option.id
                          ? 'bg-white text-[#1a1f1b] shadow-sm'
                          : 'text-stone-600 hover:text-[#1a1f1b]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={onToggleLargeText}
                aria-pressed={largeText}
                className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  largeText
                    ? 'border-[#1d4e3e] bg-[#1d4e3e] text-white'
                    : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-100'
                }`}
              >
                {largeText ? 'Large Text: On' : 'Large Text: Off'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <figure className="flex h-full flex-col overflow-hidden rounded-xl border border-stone-200 bg-[#f3efe6]">
              <div className="relative flex-1 min-h-[260px] bg-stone-200">
                {!imageError ? (
                  <img
                    src="/src/assets/images/hero_military_family_1796815628279.jpg"
                    alt="Indian military spouse and young daughter walking peacefully along a sunlit tree-lined cantonment road"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-[#ece6da] to-[#dfd7c5] p-6 text-center">
                    <ShieldCheck className="h-10 w-10 text-[#1d4e3e]" aria-hidden="true" />
                    <p className="mt-3 font-display text-lg font-semibold text-[#1a1f1b]">
                      Sainik Sambal Family Desk
                    </p>
                  </div>
                )}
              </div>
              <figcaption className="border-t border-stone-200 px-4 py-3 text-xs text-stone-600">
                Dedicated welfare navigation across Army, Navy, and Air Force households.
              </figcaption>
            </figure>
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-stone-200 pt-8 sm:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-stone-600">Verified Welfare Schemes</dt>
            <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#1a1f1b]">10</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-600">Emergency & Wellness Lines</dt>
            <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#1a1f1b]">24×7</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-600">Official Letter Templates</dt>
            <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#1a1f1b]">5</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-600">Supported Languages</dt>
            <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#1a1f1b]">3</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
