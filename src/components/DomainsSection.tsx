import { Language, TRAINING_DOMAINS, TrainingDomain, UI_COPY } from '../data/content';

interface DomainsSectionProps {
  lang: Language;
  onSelectDomain: (domain: TrainingDomain) => void;
}

export function DomainsSection({ lang, onSelectDomain }: DomainsSectionProps) {
  const copy = UI_COPY[lang].domainsSection;

  return (
    <section className="py-12 sm:py-16 lg:py-24 relative" id="domains">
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
          {TRAINING_DOMAINS.map((domain, index) => {
            const isSeventh = index === 6;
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
      </div>
    </section>
  );
}
