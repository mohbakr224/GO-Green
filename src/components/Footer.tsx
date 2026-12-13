import { Language, SOCIAL_LINKS, UI_COPY } from '../data/content';
import type { SiteSettings } from '../services/api';
import { GoGreenLogo } from './Header';

interface FooterProps {
  lang: Language;
  onNavigate: (sectionId: string) => void;
  onOpenLegal: (type: 'privacy' | 'terms') => void;
  siteSettings?: SiteSettings | null;
}

export function Footer({ lang, onNavigate, onOpenLegal, siteSettings }: FooterProps) {
  const copy = UI_COPY[lang].footer;
  const nav = UI_COPY[lang].nav;

  const whatsappUrl = siteSettings?.whatsapp
    ? `https://wa.me/${siteSettings.whatsapp.replace(/[^\d]/g, '')}`
    : SOCIAL_LINKS.whatsapp;
  const phoneDisplay = siteSettings?.whatsapp || SOCIAL_LINKS.phoneDisplay;
  const phoneHref = siteSettings?.whatsapp
    ? `tel:${siteSettings.whatsapp}`
    : SOCIAL_LINKS.phoneHref;
  const linkedinUrl = siteSettings?.linkedin || SOCIAL_LINKS.linkedin;
  const instagramUrl = siteSettings?.instagram || SOCIAL_LINKS.instagram;
  const facebookUrl = siteSettings?.facebook || SOCIAL_LINKS.facebook;
  const emailDisplay = siteSettings?.email || 'info@gogreen-ye.com';
  const branchAddress = siteSettings?.address || copy.branchAddress;
  const footerTagline = siteSettings?.footer_text || copy.tagline;

  const quickLinks = [
    { id: 'hero', label: nav.home },
    { id: 'vision-mission', label: nav.about },
    { id: 'domains', label: nav.domains },
    { id: 'objectives', label: copy.objectivesLink },
    { id: 'values-principles', label: nav.values },
    { id: 'contact', label: UI_COPY[lang].registerNow },
  ];

  return (
    <footer className="bg-primary text-on-primary border-t border-primary-container">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-margin py-8 sm:py-space-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 pb-8 sm:pb-12 border-b border-white/10">
          {/* Brand Summary Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <GoGreenLogo inverted />
            </div>
            <p className="text-body-sm font-body-sm text-primary-fixed max-w-md leading-relaxed">
              {copy.summary}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <a
                aria-label="LinkedIn"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-white/10 hover:bg-secondary flex items-center justify-center text-on-primary transition-colors"
                href={linkedinUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                aria-label="Instagram"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-white/10 hover:bg-secondary flex items-center justify-center text-on-primary transition-colors"
                href={instagramUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
                </svg>
              </a>
              <a
                aria-label="Facebook"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-white/10 hover:bg-secondary flex items-center justify-center text-on-primary transition-colors"
                href={facebookUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
                </svg>
              </a>
              <a
                aria-label="WhatsApp"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-white/10 hover:bg-secondary flex items-center justify-center text-on-primary transition-colors"
                href={whatsappUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span className="material-symbols-outlined text-lg">chat</span>
              </a>
              <a
                aria-label="Email"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-white/10 hover:bg-secondary flex items-center justify-center text-on-primary transition-colors"
                href={`mailto:${emailDisplay}`}
              >
                <span className="material-symbols-outlined text-lg">mail</span>
              </a>
            </div>
          </div>

          {/* Links Column 1 */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="text-label-lg font-label-lg text-secondary-fixed">
              {copy.quickLinksTitle}
            </h4>
            <ul className="grid grid-cols-2 gap-2 text-xs font-body-sm text-primary-fixed">
              {quickLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.id);
                    }}
                    className="hover:text-secondary-fixed transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Micro Column */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-label-lg font-label-lg text-secondary-fixed">
              {copy.branchTitle}
            </h4>
            <div className="text-xs font-body-sm text-primary-fixed/90 space-y-2 leading-relaxed">
              <div>{branchAddress}</div>
              <a
                href={phoneHref}
                className={`${lang === 'ar' ? 'text-right' : 'text-left'} block hover:text-secondary-fixed transition-colors tabular-nums`}
                dir="ltr"
              >
                {phoneDisplay}
              </a>
              <div>{copy.branchHours}</div>
            </div>
          </div>
        </div>

        {/* Copyright Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-label-md text-primary-fixed/70">
          <div>{copy.copyright}</div>
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center">
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-secondary-fixed transition-colors cursor-pointer"
            >
              {copy.privacy}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-secondary-fixed transition-colors cursor-pointer"
            >
              {copy.terms}
            </button>
            <span aria-hidden="true">·</span>
            <span>{footerTagline}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
