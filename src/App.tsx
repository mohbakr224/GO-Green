import { useEffect, useRef, useState } from 'react';
import { AdminPage } from './components/AdminPage';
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
import {
  ApiListItem,
  ApiProgram,
  ApiTrainingField,
  fetchFields,
  fetchObjectives,
  fetchPrinciples,
  fetchPrograms,
  fetchSiteContent,
  fetchValues,
  SiteResponse,
} from './services/api';

const NAV_SECTION_IDS = [
  'hero',
  'vision-mission',
  'domains',
  'values-principles',
  'contact',
] as const;

function getAdminRoutePath(): string {
  const raw = (import.meta.env.VITE_ADMIN_PATH || '/gg-control').trim();
  const normalized = '/' + raw.replace(/^\/+|\/+$/g, '');
  return normalized === '/' ? '/gg-control' : normalized;
}

const ADMIN_ROUTE_PATH = getAdminRoutePath();

function checkIsAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
  return cleanPath === ADMIN_ROUTE_PATH;
}

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsAdminPath);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [contentRevision, setContentRevision] = useState<number>(0);

  const [activeSection, setActiveSection] = useState<string>('hero');
  const [selectedDomainValue, setSelectedDomainValue] = useState<string>('');
  const [selectedProgramId, setSelectedProgramId] = useState<number | null>(null);
  const [modalDomain, setModalDomain] = useState<TrainingDomain | null>(null);
  const [legalModalType, setLegalModalType] = useState<'privacy' | 'terms' | null>(null);

  const [siteData, setSiteData] = useState<SiteResponse | null>(null);
  const [objectives, setObjectives] = useState<ApiListItem[]>([]);
  const [values, setValues] = useState<ApiListItem[]>([]);
  const [principles, setPrinciples] = useState<ApiListItem[]>([]);
  const [fields, setFields] = useState<ApiTrainingField[]>([]);

  const [programs, setPrograms] = useState<ApiProgram[]>([]);
  const [allPrograms, setAllPrograms] = useState<ApiProgram[]>([]);
  const [programsLoading, setProgramsLoading] = useState<boolean>(true);
  const [programFilterUpcoming, setProgramFilterUpcoming] = useState<boolean>(false);
  const [programFilterField, setProgramFilterField] = useState<string>('');

  const programmaticScrollUntilRef = useRef<number>(0);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(checkIsAdminPath());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.title = isAdminRoute
      ? lang === 'ar'
        ? 'لوحة الإدارة | GO GREEN'
        : 'Admin Console | GO GREEN'
      : UI_COPY[lang].pageTitle;

    const existingRobots = document.querySelector('meta[name="robots"]');
    if (isAdminRoute) {
      const meta = existingRobots ?? document.createElement('meta');
      meta.setAttribute('name', 'robots');
      meta.setAttribute('content', 'noindex, nofollow, noarchive');
      if (!existingRobots) {
        document.head.appendChild(meta);
      }
    } else if (existingRobots) {
      existingRobots.remove();
    }
  }, [lang, isAdminRoute]);

  // Fetch bilingual site content, objectives, values, principles, and fields whenever language changes
  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([
      fetchSiteContent(lang),
      fetchObjectives(lang),
      fetchValues(lang),
      fetchPrinciples(lang),
      fetchFields(lang),
      fetchPrograms(lang),
    ]).then(([siteRes, objRes, valRes, prinRes, fieldsRes, allProgsRes]) => {
      if (cancelled) return;
      if (siteRes.status === 'fulfilled') setSiteData(siteRes.value);
      if (objRes.status === 'fulfilled') setObjectives(objRes.value);
      if (valRes.status === 'fulfilled') setValues(valRes.value);
      if (prinRes.status === 'fulfilled') setPrinciples(prinRes.value);
      if (fieldsRes.status === 'fulfilled') setFields(fieldsRes.value);
      if (allProgsRes.status === 'fulfilled') setAllPrograms(allProgsRes.value);
    });

    return () => {
      cancelled = true;
    };
  }, [lang, contentRevision]);

  // Fetch filtered programs from backend
  useEffect(() => {
    let cancelled = false;
    setProgramsLoading(true);

    fetchPrograms(lang, {
      upcoming: programFilterUpcoming || undefined,
      field: programFilterField || undefined,
    })
      .then((list) => {
        if (!cancelled) setPrograms(list);
      })
      .catch(() => {
        if (!cancelled) setPrograms([]);
      })
      .finally(() => {
        if (!cancelled) setProgramsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lang, programFilterUpcoming, programFilterField, contentRevision]);

  useEffect(() => {
    const updateActiveOnScroll = () => {
      if (Date.now() < programmaticScrollUntilRef.current) {
        return;
      }

      const headerEl = document.getElementById('main-header');
      const headerHeight = headerEl ? headerEl.offsetHeight : 64;
      const scrollMarker = window.scrollY + headerHeight + 48;

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveSection('contact');
        return;
      }

      let current: string = 'hero';
      for (const id of NAV_SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', updateActiveOnScroll, { passive: true });
    window.addEventListener('resize', updateActiveOnScroll, { passive: true });
    updateActiveOnScroll();

    return () => {
      window.removeEventListener('scroll', updateActiveOnScroll);
      window.removeEventListener('resize', updateActiveOnScroll);
    };
  }, []);

  const handleNavigate = (sectionId: string) => {
    const navTarget = sectionId === 'objectives' ? 'domains' : sectionId;
    setActiveSection(navTarget);
    programmaticScrollUntilRef.current = Date.now() + 800;

    requestAnimationFrame(() => {
      if (sectionId === 'hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const el = document.getElementById(sectionId);
      if (!el) return;

      const headerEl = document.getElementById('main-header');
      const headerHeight = headerEl ? headerEl.offsetHeight : 64;
      const targetTop = el.getBoundingClientRect().top + window.scrollY - headerHeight - 4;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth',
      });
    });
  };

  const handleEnrollFromModal = (domainValue: string) => {
    setSelectedDomainValue(domainValue);
    setSelectedProgramId(null);
    setModalDomain(null);
    handleNavigate('contact');
  };

  const handleEnrollProgram = (program: ApiProgram) => {
    setSelectedProgramId(program.id);
    setSelectedDomainValue(program.field);
    setModalDomain(null);
    handleNavigate('contact');
  };

  const exitAdmin = () => {
    window.history.pushState(null, '', '/');
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isAdminRoute) {
    return (
      <AdminPage
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        onExitAdmin={exitAdmin}
        onContentUpdated={() => setContentRevision((n) => n + 1)}
        adminToken={adminToken}
        onSetAdminToken={setAdminToken}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-surface font-body-md">
      <Header
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        activeSection={activeSection}
        onNavigate={handleNavigate}
        siteSettings={siteData?.settings}
      />

      <main>
        <HeroSection lang={lang} onNavigate={handleNavigate} siteData={siteData} />
        <VisionMissionSection lang={lang} siteData={siteData} />
        <DomainsSection
          lang={lang}
          fields={fields}
          programs={programs}
          programsLoading={programsLoading}
          programFilterUpcoming={programFilterUpcoming}
          programFilterField={programFilterField}
          onChangeProgramFilterUpcoming={setProgramFilterUpcoming}
          onChangeProgramFilterField={setProgramFilterField}
          onSelectDomain={setModalDomain}
          onEnrollProgram={handleEnrollProgram}
        />
        <ObjectivesSection lang={lang} items={objectives} />
        <ValuesPrinciplesSection lang={lang} values={values} principles={principles} />
        <ContactSection
          lang={lang}
          selectedDomainValue={selectedDomainValue}
          onChangeDomainValue={setSelectedDomainValue}
          selectedProgramId={selectedProgramId}
          onChangeProgramId={setSelectedProgramId}
          fields={fields}
          programs={allPrograms}
          siteSettings={siteData?.settings}
        />
      </main>

      <Footer
        lang={lang}
        onNavigate={handleNavigate}
        onOpenLegal={setLegalModalType}
        siteSettings={siteData?.settings}
      />

      <DomainModal
        domain={modalDomain}
        lang={lang}
        onClose={() => setModalDomain(null)}
        onEnroll={handleEnrollFromModal}
        onEnrollProgram={handleEnrollProgram}
      />

      <LegalModal
        type={legalModalType}
        lang={lang}
        onClose={() => setLegalModalType(null)}
      />
    </div>
  );
}
