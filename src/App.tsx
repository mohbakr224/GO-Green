import { useEffect, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { DomainModal } from './components/DomainModal';
import { DomainsSection } from './components/DomainsSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LegalModal } from './components/LegalModal';
import { ObjectivesSection } from './components/ObjectivesSection';
import { ValuesPrinciplesSection } from './components/ValuesPrinciplesSection';
import { VisionMissionSection } from './components/VisionMissionSection';
import { Language, TrainingDomain, UI_COPY } from './data/content';

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [selectedDomainValue, setSelectedDomainValue] = useState<string>('');
  const [modalDomain, setModalDomain] = useState<TrainingDomain | null>(null);
  const [legalModalType, setLegalModalType] = useState<'privacy' | 'terms' | null>(null);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.title = UI_COPY[lang].pageTitle;
  }, [lang]);

  useEffect(() => {
    const sectionIds = ['hero', 'vision-mission', 'domains', 'values-principles', 'contact'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target?.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleEnrollFromModal = (domainValue: string) => {
    setSelectedDomainValue(domainValue);
    setModalDomain(null);
    handleNavigate('contact');
  };

  return (
    <div className="min-h-screen bg-background text-on-surface font-body-md">
      <Header
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      <main>
        <HeroSection lang={lang} onNavigate={handleNavigate} />
        <VisionMissionSection lang={lang} />
        <DomainsSection lang={lang} onSelectDomain={setModalDomain} />
        <ObjectivesSection lang={lang} />
        <ValuesPrinciplesSection lang={lang} />
        <ContactSection
          lang={lang}
          selectedDomainValue={selectedDomainValue}
          onChangeDomainValue={setSelectedDomainValue}
        />
      </main>

      <Footer
        lang={lang}
        onNavigate={handleNavigate}
        onOpenLegal={setLegalModalType}
      />

      <DomainModal
        domain={modalDomain}
        lang={lang}
        onClose={() => setModalDomain(null)}
        onEnroll={handleEnrollFromModal}
      />

      <LegalModal
        type={legalModalType}
        lang={lang}
        onClose={() => setLegalModalType(null)}
      />
    </div>
  );
}
