import { Language, OBJECTIVES, UI_COPY } from '../data/content';
import type { ApiListItem } from '../services/api';

interface ObjectivesSectionProps {
  lang: Language;
  items?: ApiListItem[];
}

function toArabicIndicDigits(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((d) => digits[Number(d)] ?? d)
    .join('');
}

export function ObjectivesSection({ lang, items }: ObjectivesSectionProps) {
  const copy = UI_COPY[lang].objectivesSection;

  const sortedItems =
    items && items.length > 0
      ? [...items]
          .sort((a, b) => a.order - b.order)
          .map((item, idx) => ({
            key: String(item.id),
            numAr: toArabicIndicDigits(item.order || idx + 1),
            numEn: String(item.order || idx + 1).padStart(2, '0'),
            text: item.text || item.title,
            highlight: idx === items.length - 1 && items.length % 4 === 3,
          }))
      : OBJECTIVES.map((obj) => ({
          key: obj.numEn,
          numAr: obj.numAr,
          numEn: obj.numEn,
          text: lang === 'ar' ? obj.titleAr : obj.titleEn,
          highlight: obj.highlight,
        }));

  return (
    <section
      className="py-12 sm:py-16 bg-surface-container-lowest border-y border-outline-variant/30 scroll-mt-16 sm:scroll-mt-20"
      id="objectives"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {sortedItems.map((obj) => (
            <div
              key={obj.key}
              className={`bg-surface-container-low p-4 sm:p-5 rounded-xl border border-outline-variant/20 flex items-start gap-3.5 sm:gap-4 hover:border-secondary transition-colors ${
                obj.highlight ? 'sm:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full font-headline-sm flex items-center justify-center shrink-0 font-bold tabular-nums ${
                  obj.highlight
                    ? 'bg-secondary text-on-secondary'
                    : 'bg-primary text-on-primary'
                }`}
              >
                {lang === 'ar' ? obj.numAr : obj.numEn}
              </div>
              <h3 className="text-body-md font-headline-sm text-primary font-semibold leading-snug pt-1">
                {obj.text}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
