import { useEffect } from 'react';
import { Language, TrainingDomain, UI_COPY } from '../data/content';

interface DomainModalProps {
  domain: TrainingDomain | null;
  lang: Language;
  onClose: () => void;
  onEnroll: (domainValue: string) => void;
}

export function DomainModal({ domain, lang, onClose, onEnroll }: DomainModalProps) {
  useEffect(() => {
    if (!domain) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [domain, onClose]);

  if (!domain) return null;
  const copy = UI_COPY[lang].modal;
  const modules = lang === 'ar' ? domain.modulesAr : domain.modulesEn;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="domain-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-8 custom-shadow-lg space-y-5 sm:space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-secondary-fixed/50 text-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">{domain.icon}</span>
            </div>
            <div>
              <h3 id="domain-modal-title" className="text-headline-sm font-headline-sm text-primary">
                {lang === 'ar' ? domain.titleAr : domain.titleEn}
              </h3>
              <p className="text-xs font-label-sm text-secondary font-bold">
                {lang === 'ar' ? domain.subtitleEn : domain.titleAr}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <p className="text-body-md font-body-md text-on-surface-variant leading-relaxed">
          {lang === 'ar' ? domain.descriptionAr : domain.descriptionEn}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-surface-container-low rounded-xl p-4 border border-outline-variant/25">
          <div>
            <div className="text-[11px] font-label-sm text-outline">{copy.duration}</div>
            <div className="text-xs font-label-lg font-bold text-primary mt-0.5">
              {lang === 'ar' ? domain.durationAr : domain.durationEn}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-label-sm text-outline">{copy.audience}</div>
            <div className="text-xs font-label-lg font-bold text-primary mt-0.5">
              {lang === 'ar' ? domain.audienceAr : domain.audienceEn}
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-label-lg font-bold text-primary">{copy.curriculum}</h4>
          <ul className="space-y-2">
            {modules.map((mod) => (
              <li
                key={mod}
                className="flex items-start gap-2.5 text-body-sm font-body-sm text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-secondary text-[18px] mt-0.5 shrink-0">
                  check_circle
                </span>
                <span>{mod}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 pt-2 border-t border-outline-variant/20">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-lg border border-outline-variant/50 text-on-surface-variant hover:text-primary hover:bg-surface-container font-label-md text-xs transition-colors cursor-pointer"
          >
            {copy.close}
          </button>
          <button
            type="button"
            onClick={() => onEnroll(domain.value)}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 bg-primary-container hover:bg-primary text-on-primary px-6 py-2.5 rounded-lg font-label-lg text-sm transition-colors cursor-pointer"
          >
            <span>{copy.enroll}</span>
            <span className="material-symbols-outlined text-[18px]">
              {lang === 'ar' ? 'arrow_back' : 'arrow_forward'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
