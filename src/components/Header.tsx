import { useState } from 'react';
import { Language, SOCIAL_LINKS, STITCH_LOGO_URL, UI_COPY } from '../data/content';
import type { SiteSettings } from '../services/api';

interface HeaderProps {
  lang: Language;
  onToggleLang: () => void;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  siteSettings?: SiteSettings | null;
}

export function GoGreenLogo({ inverted = false }: { inverted?: boolean }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
        <span
          className={`inline-flex items-center justify-center w-9 h-9 rounded-lg font-display-lg font-extrabold text-base ${
            inverted
              ? 'bg-secondary-fixed text-primary'
              : 'bg-primary-container text-on-primary'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">eco</span>
        </span>
        <span
          className={`font-display-lg font-extrabold text-xl tracking-tight ${
            inverted ? 'text-on-primary' : 'text-primary'
          }`}
        >
          GO <span className={inverted ? 'text-secondary-fixed' : 'text-secondary'}>GREEN</span>
        </span>
      </span>
    );
  }

  return (
    <img
      src={STITCH_LOGO_URL}
      alt="GO GREEN Logo"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`h-10 sm:h-11 w-auto object-contain ${inverted ? 'brightness-0 invert' : ''}`}
    />
  );
}

export function Header({
  lang,
  onToggleLang,
  activeSection,
  onNavigate,
  siteSettings,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const copy = UI_COPY[lang];
  const phoneDisplay = siteSettings?.whatsapp || SOCIAL_LINKS.phoneDisplay;
  const phoneHref = siteSettings?.whatsapp
    ? `tel:${siteSettings.whatsapp}`
    : SOCIAL_LINKS.phoneHref;
  const locationDisplay = siteSettings?.address || copy.locationShort;

  const navItems = [
    { id: 'hero', label: copy.nav.home },
    { id: 'vision-mission', label: copy.nav.about },
    { id: 'domains', label: copy.nav.domains },
    { id: 'values-principles', label: copy.nav.values },
    { id: 'contact', label: copy.nav.contact },
  ];

  const handleLinkClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* TOP ANNOUNCEMENT BAR */}
      <aside
        aria-label={lang === 'ar' ? 'الإعلان الترويجي' : 'Announcement bar'}
        className="bg-primary text-on-primary py-1.5 px-4 sm:px-margin text-[11px] sm:text-xs border-b border-outline-variant/20 relative z-50"
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1.5 sm:gap-2">
          <div className="hidden sm:flex items-center gap-2 font-label-md">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-secondary-fixed text-on-secondary-fixed shrink-0">
              <span className="material-symbols-outlined text-[14px]">eco</span>
            </span>
            <span className="tracking-wide">{copy.announcement}</span>
          </div>
          <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-3 sm:gap-4 font-label-md shrink-0">
            <a
              className="flex items-center gap-1.5 hover:text-secondary-fixed transition-colors whitespace-nowrap py-0.5"
              href={phoneHref}
            >
              <span className="material-symbols-outlined text-[15px] sm:text-[16px]">call</span>
              <span dir="ltr">{phoneDisplay}</span>
            </a>
            <span className="hidden sm:inline text-outline-variant/40" aria-hidden="true">
              |
            </span>
            <span className="flex items-center gap-1 text-primary-fixed whitespace-nowrap">
              <span className="material-symbols-outlined text-[14px]">location_on</span>
              <span>{locationDisplay}</span>
            </span>
          </div>
        </div>
      </aside>

      {/* SHARED TOP APP BAR */}
      <header
        id="main-header"
        className="sticky top-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/30 shadow-sm transition-all duration-200"
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-margin flex justify-between items-center h-14 sm:h-16 gap-3 sm:gap-4 lg:gap-6">
          {/* Logo Container */}
          <a
            className="text-headline-sm font-headline-sm font-bold text-primary flex items-center gap-space-xs focus-visible:outline-2 focus-visible:outline-secondary rounded-md shrink-0"
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('hero');
            }}
          >
            <GoGreenLogo />
          </a>

          {/* Desktop Navigation Links */}
          <nav
            aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Main navigation'}
            className="hidden md:flex items-center gap-4 lg:gap-7"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`text-xs lg:text-sm font-label-lg transition-colors whitespace-nowrap shrink-0 py-1.5 ${
                    isActive
                      ? 'text-secondary font-bold border-b-2 border-secondary'
                      : 'text-on-surface-variant hover:text-primary border-b-2 border-transparent'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Trailing Action Cluster */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label={copy.langAria}
              className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] text-xs font-label-md rounded-lg text-primary border border-outline-variant/40 hover:bg-surface-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">language</span>
              <span>{copy.langButton}</span>
            </button>

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('contact');
              }}
              className="hidden sm:inline-flex items-center gap-2 bg-primary-container text-on-primary hover:bg-primary font-label-lg px-5 py-2.5 rounded-lg transition-all duration-200 ease-in-out active:scale-95 shadow-sm whitespace-nowrap shrink-0"
            >
              <span>{copy.registerNow}</span>
              <span className="material-symbols-outlined text-[18px]">
                {lang === 'ar' ? 'arrow_back' : 'arrow_forward'}
              </span>
            </a>

            <button
              type="button"
              aria-label={lang === 'ar' ? 'القائمة' : 'Menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg focus-visible:outline-2 focus-visible:outline-secondary cursor-pointer"
            >
              <span className="material-symbols-outlined text-2xl">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-surface-container-lowest border-t border-outline-variant/20 px-4 py-4 shadow-lg max-h-[calc(100vh-3.5rem)] overflow-y-auto">
            <nav className="flex flex-col gap-1.5 font-label-lg">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.id);
                    }}
                    className={`min-h-[44px] flex items-center rounded-lg px-3 transition-colors ${
                      isActive
                        ? 'text-secondary font-bold bg-secondary-fixed/25'
                        : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <div className="pt-2">
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick('contact');
                  }}
                  className="w-full min-h-[44px] flex items-center justify-center bg-primary-container text-on-primary py-2.5 rounded-lg font-label-lg"
                >
                  {copy.registerNow}
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
