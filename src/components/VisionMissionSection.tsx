import { Language, UI_COPY } from '../data/content';
import type { SiteResponse } from '../services/api';

interface VisionMissionSectionProps {
  lang: Language;
  siteData?: SiteResponse | null;
}

export function VisionMissionSection({ lang, siteData }: VisionMissionSectionProps) {
  const copy = UI_COPY[lang].visionMission;
  const vision = siteData?.sections?.vision;
  const mission = siteData?.sections?.mission;
  const about = siteData?.sections?.about;

  return (
    <section
      className="py-12 sm:py-16 bg-surface-container-low/60 border-y border-outline-variant/25 relative scroll-mt-16 sm:scroll-mt-20"
      id="vision-mission"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-margin">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <div className="text-secondary font-label-md text-xs mb-2 tracking-wide">
            {about?.title || copy.kicker}
          </div>
          <h2 className="text-headline-lg font-headline-lg text-primary tracking-tight text-balance">
            {copy.title}
          </h2>
          <p className="text-body-md font-body-md text-on-surface-variant mt-2">{copy.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
          {/* Vision Card */}
          <div className="bg-surface-container-lowest rounded-2xl p-5 sm:p-8 border border-outline-variant/30 custom-shadow hover:border-secondary transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-secondary-fixed/50 text-secondary flex items-center justify-center mb-4 sm:mb-6">
                <span className="material-symbols-outlined text-2xl sm:text-3xl">visibility</span>
              </div>
              <h3 className="text-headline-md font-headline-md text-primary mb-3 sm:mb-4">
                {vision?.title || copy.visionTitle}
              </h3>
              <p className="text-body-lg font-body-lg text-on-surface-variant leading-relaxed">
                {vision?.body || copy.visionBody}
              </p>
            </div>
          </div>

          {/* Mission Card */}
          <div className="bg-surface-container-lowest rounded-2xl p-5 sm:p-8 border border-outline-variant/30 custom-shadow hover:border-secondary transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-secondary-fixed/50 text-secondary flex items-center justify-center mb-4 sm:mb-6">
                <span className="material-symbols-outlined text-2xl sm:text-3xl">flag</span>
              </div>
              <h3 className="text-headline-md font-headline-md text-primary mb-3 sm:mb-4">
                {mission?.title || copy.missionTitle}
              </h3>
              <p className="text-body-lg font-body-lg text-on-surface-variant leading-relaxed">
                {mission?.body || copy.missionBody}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
