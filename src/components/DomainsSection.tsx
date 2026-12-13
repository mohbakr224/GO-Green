import { useEffect, useState } from 'react';
import {
  HERO_IMAGE_URL,
  Language,
  TRAINING_DOMAINS,
  TrainingDomain,
  UI_COPY,
} from '../data/content';
import type { ApiProgram, ApiTrainingField } from '../services/api';

interface DomainsSectionProps {
  lang: Language;
  fields?: ApiTrainingField[];
  programs: ApiProgram[];
  programsLoading: boolean;
  programFilterUpcoming: boolean;
  programFilterField: string;
  onChangeProgramFilterUpcoming: (upcoming: boolean) => void;
  onChangeProgramFilterField: (slug: string) => void;
  onSelectDomain: (domain: TrainingDomain) => void;
  onEnrollProgram: (program: ApiProgram) => void;
}

export function DomainsSection({
  lang,
  fields,
  programs,
  programsLoading,
  programFilterUpcoming,
  programFilterField,
  onChangeProgramFilterUpcoming,
  onChangeProgramFilterField,
  onSelectDomain,
  onEnrollProgram,
}: DomainsSectionProps) {
  const copy = UI_COPY[lang].domainsSection;
  const [lightboxProgram, setLightboxProgram] = useState<{ src: string; title: string } | null>(
    null
  );

  useEffect(() => {
    if (!lightboxProgram) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxProgram(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxProgram]);

  const domainCards: TrainingDomain[] =
    fields && fields.length > 0
      ? [...fields]
          .sort((a, b) => a.order - b.order)
          .map((apiField, idx) => {
            const matched =
              TRAINING_DOMAINS.find((d) => d.id === apiField.slug) ||
              TRAINING_DOMAINS[idx] ||
              TRAINING_DOMAINS[0];
            return {
              ...matched,
              id: apiField.slug,
              value: apiField.slug,
              titleAr: lang === 'ar' ? apiField.title : matched.titleAr,
              titleEn: lang === 'en' ? apiField.title : matched.titleEn,
              subtitleEn: lang === 'ar' ? matched.subtitleEn : matched.titleAr,
              descriptionAr: lang === 'ar' ? apiField.summary : matched.descriptionAr,
              descriptionEn: lang === 'en' ? apiField.summary : matched.descriptionEn,
            };
          })
      : TRAINING_DOMAINS;

  return (
    <section
      className="py-12 sm:py-16 lg:py-24 relative scroll-mt-16 sm:scroll-mt-20"
      id="domains"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-margin">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <div className="text-secondary font-label-md text-xs mb-2 tracking-wide">
            {copy.kicker}
          </div>
          <h2 className="text-headline-lg font-headline-lg text-primary tracking-tight text-balance">
            {copy.title}
          </h2>
          <p className="text-body-md font-body-md text-on-surface-variant mt-3">
            {copy.subtitle}
          </p>
        </div>

        {/* 7 Domains Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {domainCards.map((domain, index) => {
            const isSeventh = index === 6 && domainCards.length === 7;
            return (
              <button
                key={domain.id}
                type="button"
                onClick={() => onSelectDomain(domain)}
                className={`group bg-surface-container-lowest rounded-xl p-5 sm:p-6 border border-outline-variant/30 custom-shadow hover:-translate-y-1 hover:border-secondary transition-all duration-300 flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-secondary ${
                  lang === 'ar' ? 'text-right' : 'text-left'
                } ${
                  isSeventh
                    ? 'md:col-span-2 lg:col-span-3 lg:max-w-md lg:mx-auto w-full'
                    : ''
                }`}
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-secondary-fixed/50 text-secondary flex items-center justify-center mb-4 sm:mb-5 group-hover:bg-secondary group-hover:text-on-secondary transition-colors">
                    <span className="material-symbols-outlined text-2xl">{domain.icon}</span>
                  </div>
                  <h3 className="text-headline-sm font-headline-sm text-primary mb-1">
                    {lang === 'ar' ? domain.titleAr : domain.titleEn}
                  </h3>
                  <span className="text-[11px] font-label-sm text-secondary font-bold block mb-3">
                    {lang === 'ar' ? domain.subtitleEn : domain.titleAr}
                  </span>
                  <p className="text-body-sm font-body-sm text-on-surface-variant leading-relaxed">
                    {lang === 'ar' ? domain.descriptionAr : domain.descriptionEn}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-outline-variant/20 flex flex-wrap items-center justify-between gap-2 text-xs font-label-md text-secondary">
                  <span>{lang === 'ar' ? domain.durationAr : domain.durationEn}</span>
                  <span className="inline-flex items-center gap-1 group-hover:underline">
                    <span>{copy.viewDetails}</span>
                    <span className="material-symbols-outlined text-[16px]">
                      {lang === 'ar' ? 'arrow_back' : 'arrow_forward'}
                    </span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Scheduled Programs Catalog */}
        <div className="mt-14 sm:mt-20 pt-10 sm:pt-12 border-t border-outline-variant/25">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h3 className="text-headline-md font-headline-md text-primary">
                {copy.programsTitle}
              </h3>
              <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
                {copy.programsSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center p-1 bg-surface-container rounded-lg border border-outline-variant/30">
                <button
                  type="button"
                  onClick={() => onChangeProgramFilterUpcoming(false)}
                  className={`px-3 py-1.5 text-xs font-label-md rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    !programFilterUpcoming
                      ? 'bg-surface-container-lowest text-primary font-bold shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {copy.programsAll}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeProgramFilterUpcoming(true)}
                  className={`px-3 py-1.5 text-xs font-label-md rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    programFilterUpcoming
                      ? 'bg-surface-container-lowest text-primary font-bold shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {copy.programsUpcoming}
                </button>
              </div>

              <select
                aria-label={copy.filterAll}
                value={programFilterField}
                onChange={(e) => onChangeProgramFilterField(e.target.value)}
                className="h-9 px-3 text-xs font-label-md bg-surface-container-lowest border border-outline-variant/40 rounded-lg text-primary focus:outline-none focus:border-secondary"
              >
                <option value="">{copy.filterAll}</option>
                {domainCards.map((d) => (
                  <option key={d.id} value={d.id}>
                    {lang === 'ar' ? d.titleAr : d.titleEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {programsLoading ? (
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/30 p-8 text-center text-body-sm font-body-sm text-on-surface-variant">
              {copy.programsLoading}
            </div>
          ) : programs.length === 0 ? (
            <div className="bg-surface-container-low/70 rounded-xl border border-outline-variant/30 p-6 sm:p-8 text-center max-w-2xl mx-auto">
              <span className="material-symbols-outlined text-3xl text-secondary mb-2 block">
                event_upcoming
              </span>
              <p className="text-body-sm font-body-sm text-on-surface-variant leading-relaxed">
                {copy.programsEmpty}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {programs.map((prog) => {
                const fieldMeta = domainCards.find((d) => d.id === prog.field);
                return (
                  <div
                    key={prog.id}
                    className="bg-surface-container-lowest rounded-xl border border-outline-variant/30 custom-shadow overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {prog.image ? (
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxProgram({ src: prog.image!, title: prog.title })
                          }
                          aria-label={prog.title}
                          className="group relative h-60 sm:h-64 w-full bg-surface-container-low border-b border-outline-variant/20 overflow-hidden flex items-center justify-center p-2 cursor-zoom-in"
                        >
                          <img
                            src={prog.image}
                            alt={prog.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                          <span className="absolute bottom-2.5 end-2.5 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary/80 text-on-primary opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                            <span className="material-symbols-outlined text-[18px]">zoom_in</span>
                          </span>
                        </button>
                      ) : (
                        <div className="h-52 w-full bg-surface-container overflow-hidden">
                          <img
                            src={HERO_IMAGE_URL}
                            alt={prog.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-5 space-y-3">
                        <div className="flex items-center gap-2 text-xs text-secondary font-label-md">
                          <span>
                            {fieldMeta
                              ? lang === 'ar'
                                ? fieldMeta.titleAr
                                : fieldMeta.titleEn
                              : prog.field}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{prog.mode_label}</span>
                        </div>
                        <h4 className="text-headline-sm font-headline-sm text-primary">
                          {prog.title}
                        </h4>
                        <p className="text-body-sm font-body-sm text-on-surface-variant line-clamp-3">
                          {prog.description}
                        </p>

                        <div className="pt-2 space-y-1 text-xs font-body-sm text-on-surface-variant">
                          {prog.trainer && (
                            <div>
                              <strong className="text-primary">{copy.trainerLabel}</strong>{' '}
                              {prog.trainer}
                            </div>
                          )}
                          {prog.start_date && (
                            <div className="tabular-nums">
                              <strong className="text-primary">{copy.startDateLabel}</strong>{' '}
                              {prog.start_date}
                            </div>
                          )}
                          {prog.duration && (
                            <div>
                              <strong className="text-primary">{copy.durationLabel}</strong>{' '}
                              {prog.duration}
                            </div>
                          )}
                          {prog.location && (
                            <div>
                              <strong className="text-primary">{copy.locationLabel}</strong>{' '}
                              {prog.location}
                            </div>
                          )}
                          <div className="tabular-nums">
                            <strong className="text-primary">{copy.priceLabel}</strong>{' '}
                            {prog.price !== null && prog.price !== ''
                              ? prog.price
                              : copy.freeLabel}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      <button
                        type="button"
                        disabled={!prog.registration_open}
                        onClick={() => onEnrollProgram(prog)}
                        className={`w-full min-h-[44px] rounded-lg font-label-lg text-xs transition-colors flex items-center justify-center gap-2 ${
                          prog.registration_open
                            ? 'bg-primary-container hover:bg-primary text-on-primary cursor-pointer'
                            : 'bg-surface-container text-outline cursor-not-allowed'
                        }`}
                      >
                        <span>
                          {prog.registration_open
                            ? copy.enrollProgram
                            : copy.registrationClosedLabel}
                        </span>
                        {prog.registration_open && (
                          <span className="material-symbols-outlined text-[16px]">
                            {lang === 'ar' ? 'arrow_back' : 'arrow_forward'}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {lightboxProgram && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxProgram.title}
          onClick={() => setLightboxProgram(null)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxProgram(null)}
              aria-label={UI_COPY[lang].modal.close}
              className="self-end inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
            <img
              src={lightboxProgram.src}
              alt={lightboxProgram.title}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl bg-surface-container-lowest"
            />
          </div>
        </div>
      )}
    </section>
  );
}
