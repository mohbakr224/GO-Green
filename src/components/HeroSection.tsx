import { useState } from 'react';
import { HERO_IMAGE_URL, Language, UI_COPY } from '../data/content';
import type { SiteResponse } from '../services/api';

interface HeroSectionProps {
  lang: Language;
  onNavigate: (sectionId: string) => void;
  siteData?: SiteResponse | null;
}

export function HeroSection({ lang, onNavigate, siteData }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);
  const copy = UI_COPY[lang].hero;

  const heroSection = siteData?.sections?.hero;
  const aboutSection = siteData?.sections?.about;
  const heroImageUrl = heroSection?.image || HERO_IMAGE_URL;

  const aboutParagraphs = aboutSection?.body
    ? aboutSection.body.split(/\n\s*\n/).filter(Boolean)
    : [];
  const subtitleText = aboutParagraphs[0] || copy.subtitle;
  const quoteText = aboutParagraphs[2] || copy.quote;
  const kickerText = heroSection?.title || copy.kicker;

  return (
    <section
      className="relative pt-6 pb-12 sm:pt-10 sm:pb-16 lg:pt-16 lg:pb-24 overflow-hidden"
      id="hero"
    >
      {/* Atmospheric Ambient Gradient Drops */}
      <div className="absolute -top-32 right-1/4 w-96 h-96 bg-secondary-fixed/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-0 w-80 h-80 bg-primary-fixed/25 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-margin relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Hero Text Column (7 Cols on desktop) */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            {/* Clean Kicker */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-secondary-fixed/35 border border-secondary/20 text-primary text-xs font-label-md">
              <span className="material-symbols-outlined text-secondary text-[16px]">eco</span>
              <span>{kickerText}</span>
            </div>

            {/* Headline */}
            <h1 className="text-headline-lg lg:text-display-lg font-display-lg text-primary tracking-tight leading-tight text-balance">
              {copy.titlePrefix}
              <span className="text-secondary inline-block">{copy.titleAccent}</span>
            </h1>

            {/* Subtitle */}
            <p className="text-body-lg font-body-lg text-on-surface-variant max-w-2xl leading-relaxed">
              {subtitleText}
            </p>

            {/* Philosophy Callout */}
            <p
              className={`text-body-md font-body-md text-on-surface-variant/90 max-w-2xl leading-relaxed bg-surface-container-lowest/80 border border-outline-variant/30 px-4 py-3 rounded-xl ${
                lang === 'ar' ? 'text-right' : 'text-left'
              }`}
            >
              {quoteText}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
              <a
                href="#domains"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('domains');
                }}
                className="inline-flex items-center justify-center gap-3 bg-primary-container hover:bg-primary text-on-primary px-6 sm:px-7 min-h-[48px] py-3 rounded-lg font-label-lg transition-all duration-200 shadow-md hover:shadow-lg active:scale-95 whitespace-nowrap"
              >
                <span>{copy.primaryCta}</span>
                <span className="material-symbols-outlined text-xl">
                  {lang === 'ar' ? 'arrow_back' : 'arrow_forward'}
                </span>
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('contact');
                }}
                className="inline-flex items-center justify-center gap-2.5 bg-surface-container-lowest border border-outline-variant hover:border-secondary hover:bg-surface-container text-primary px-6 min-h-[48px] py-3 rounded-lg font-label-lg transition-all duration-200 active:scale-95 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-secondary text-xl">chat</span>
                <span>{copy.secondaryCta}</span>
              </a>
            </div>
          </div>

          {/* Hero Visual Column (5 Cols on desktop) */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto rounded-2xl overflow-hidden border border-outline-variant/40 custom-shadow-lg group bg-primary-container">
              {imgError ? (
                <div className="w-full h-[280px] sm:h-[360px] lg:h-[440px] bg-gradient-to-br from-primary via-primary-container to-secondary flex flex-col items-center justify-center p-6 text-center text-on-primary">
                  <span className="material-symbols-outlined text-6xl text-secondary-fixed mb-3">
                    eco
                  </span>
                  <div className="font-headline-sm text-lg">{copy.badgeBottomTitle}</div>
                </div>
              ) : (
                <img
                  src={heroImageUrl}
                  alt={
                    heroSection?.title ||
                    (lang === 'ar'
                      ? 'GO GREEN – ورشة عمل وتدريب المهارات الخضراء في صنعاء، اليمن'
                      : 'GO GREEN – Green Skills Training Workshop in Sana\'a, Yemen')
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-[280px] sm:h-[360px] lg:h-[440px] object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              )}
              {/* Inner Gradient Protective Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent pointer-events-none" />

              {/* Top Overlay Card */}
              <div
                className={`absolute top-3 sm:top-4 ${
                  lang === 'ar' ? 'right-3 sm:right-4' : 'left-3 sm:left-4'
                } bg-surface-container-lowest/90 backdrop-blur-md py-1.5 sm:py-2 px-3 sm:px-3.5 rounded-lg border border-white/40 shadow-sm flex items-center gap-2`}
              >
                <span className="material-symbols-outlined text-secondary text-lg sm:text-xl">
                  school
                </span>
                <div>
                  <div className="text-[10px] text-outline font-label-sm">{copy.badgeTopLabel}</div>
                  <div className="text-xs font-label-lg font-bold text-primary">
                    {copy.badgeTopValue}
                  </div>
                </div>
              </div>

              {/* Bottom Overlay Card */}
              <div className="absolute bottom-3 sm:bottom-5 left-3 right-3 sm:left-4 sm:right-4 bg-surface-container-lowest/95 backdrop-blur-md p-2.5 sm:p-3.5 rounded-xl border border-white/50 shadow-md flex items-center justify-between gap-2 sm:gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-secondary-fixed text-primary font-bold shrink-0">
                    <span className="material-symbols-outlined text-lg">handyman</span>
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-label-lg font-bold text-primary truncate">
                      {copy.badgeBottomTitle}
                    </div>
                    <div className="text-[11px] font-body-sm text-on-surface-variant truncate">
                      {copy.badgeBottomDesc}
                    </div>
                  </div>
                </div>
                <span className="hidden sm:inline text-xs font-label-md text-secondary font-bold whitespace-nowrap shrink-0">
                  {copy.badgeBottomTag}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
