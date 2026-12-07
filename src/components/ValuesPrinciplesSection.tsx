import { CORE_VALUES, GUIDING_PRINCIPLES, Language, UI_COPY } from '../data/content';

interface ValuesPrinciplesSectionProps {
  lang: Language;
}

export function ValuesPrinciplesSection({ lang }: ValuesPrinciplesSectionProps) {
  const copy = UI_COPY[lang].valuesSection;

  return (
    <section
      className="py-12 sm:py-16 lg:py-24 bg-surface-container-low/60 border-b border-outline-variant/25"
      id="values-principles"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-margin">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <div className="text-secondary font-label-md text-xs mb-2 tracking-wide">
            {copy.kicker}
          </div>
          <h2 className="text-headline-lg font-headline-lg text-primary tracking-tight text-balance">
            {copy.title}
          </h2>
          <p className="text-body-md font-body-md text-on-surface-variant mt-2">{copy.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8">
          {/* Core Values */}
          <div className="bg-surface-container-lowest rounded-2xl p-5 sm:p-8 border border-outline-variant/30 custom-shadow">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-outline-variant/20">
              <div className="w-10 h-10 rounded-lg bg-secondary-fixed/50 text-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">diamond</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-primary">
                {copy.coreValuesTitle}
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CORE_VALUES.map((val) => (
                <div
                  key={val.labelEn}
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/20"
                >
                  <span className="material-symbols-outlined text-secondary text-xl shrink-0">
                    {val.icon}
                  </span>
                  <span className="font-label-lg text-primary">
                    {lang === 'ar' ? val.labelAr : val.labelEn}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Guiding Principles */}
          <div className="bg-surface-container-lowest rounded-2xl p-5 sm:p-8 border border-outline-variant/30 custom-shadow">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-outline-variant/20">
              <div className="w-10 h-10 rounded-lg bg-secondary-fixed/50 text-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">compass_calibration</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-primary">
                {copy.guidingPrinciplesTitle}
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {GUIDING_PRINCIPLES.map((principle) => (
                <div
                  key={principle.labelEn}
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/20"
                >
                  <span className="material-symbols-outlined text-secondary text-xl shrink-0">
                    check_circle
                  </span>
                  <span className="font-label-lg text-primary text-sm">
                    {lang === 'ar' ? principle.labelAr : principle.labelEn}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
