import { FormEvent, useEffect, useState } from 'react';
import { Language, SOCIAL_LINKS, TRAINING_DOMAINS, UI_COPY } from '../data/content';
import {
  ApiProgram,
  ApiTrainingField,
  SiteSettings,
  submitContact,
  submitRegistration,
} from '../services/api';

interface ContactSectionProps {
  lang: Language;
  selectedDomainValue: string;
  onChangeDomainValue: (val: string) => void;
  selectedProgramId: number | null;
  onChangeProgramId: (id: number | null) => void;
  fields?: ApiTrainingField[];
  programs: ApiProgram[];
  siteSettings?: SiteSettings | null;
}

export function ContactSection({
  lang,
  selectedDomainValue,
  onChangeDomainValue,
  selectedProgramId,
  onChangeProgramId,
  fields,
  programs,
  siteSettings,
}: ContactSectionProps) {
  const copy = UI_COPY[lang].contactSection;

  const openPrograms = programs.filter((p) => p.registration_open);
  const [requestMode, setRequestMode] = useState<'contact' | 'registration'>('contact');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [locationArea, setLocationArea] = useState('');
  const [userMessage, setUserMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<{
    kind: 'contact' | 'registration';
    name: string;
    email: string;
    phone: string;
    targetTitle: string;
  } | null>(null);

  useEffect(() => {
    if (selectedProgramId !== null) {
      setRequestMode('registration');
      setSubmittedRecord(null);
      setErrorMsg('');
    }
  }, [selectedProgramId]);

  useEffect(() => {
    if (selectedDomainValue) {
      setSubmittedRecord(null);
      setErrorMsg('');
    }
  }, [selectedDomainValue]);

  const fieldOptions =
    fields && fields.length > 0
      ? [...fields]
          .sort((a, b) => a.order - b.order)
          .map((f) => ({ value: f.slug, label: f.title }))
      : TRAINING_DOMAINS.map((d) => ({
          value: d.value,
          label: lang === 'ar' ? d.titleAr : d.titleEn,
        }));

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
  const addressDisplay = siteSettings?.address || copy.addressValue;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phoneNumber.replace(/[\s\-()]/g, '');
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    if (!fullName.trim() || !emailValid || cleanedPhone.length < 7) {
      setErrorMsg(copy.validationError);
      return;
    }

    if (requestMode === 'registration') {
      if (!selectedProgramId) {
        setErrorMsg(copy.validationError);
        return;
      }
    } else {
      if (!selectedDomainValue && !userMessage.trim()) {
        setErrorMsg(copy.validationError);
        return;
      }
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      if (requestMode === 'registration' && selectedProgramId) {
        const chosenProg = openPrograms.find((p) => p.id === selectedProgramId);
        await submitRegistration(
          {
            program: selectedProgramId,
            name: fullName.trim(),
            email: email.trim(),
            phone: phoneNumber.trim(),
            notes: [locationArea.trim(), userMessage.trim()].filter(Boolean).join(' — '),
          },
          lang
        );

        setSubmittedRecord({
          kind: 'registration',
          name: fullName.trim(),
          email: email.trim(),
          phone: phoneNumber.trim(),
          targetTitle: chosenProg?.title || `#${selectedProgramId}`,
        });
      } else {
        const domainObj = fieldOptions.find((d) => d.value === selectedDomainValue);
        const domainTitle = domainObj?.label || selectedDomainValue;

        const composedMessage = [
          domainTitle ? `${copy.domainLabel.replace(' *', '')}: ${domainTitle}` : '',
          locationArea.trim()
            ? `${copy.locationLabel}: ${locationArea.trim()}`
            : '',
          userMessage.trim(),
        ]
          .filter(Boolean)
          .join('\n');

        await submitContact(
          {
            name: fullName.trim(),
            email: email.trim(),
            phone: phoneNumber.trim(),
            message: composedMessage || domainTitle,
          },
          lang
        );

        setSubmittedRecord({
          kind: 'contact',
          name: fullName.trim(),
          email: email.trim(),
          phone: phoneNumber.trim(),
          targetTitle: domainTitle || copy.generalInquiryType,
        });
      }

      setFullName('');
      setEmail('');
      setPhoneNumber('');
      setLocationArea('');
      setUserMessage('');
      onChangeDomainValue('');
      onChangeProgramId(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : copy.validationError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className="py-12 sm:py-16 lg:py-24 relative scroll-mt-16 sm:scroll-mt-20"
      id="contact"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-margin">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Contact Information & Location */}
          <div className="lg:col-span-5 space-y-6">
            <div className="text-secondary font-label-md text-xs tracking-wide">
              {copy.kicker}
            </div>
            <h2 className="text-headline-lg font-headline-lg text-primary tracking-tight text-balance">
              {copy.title}
            </h2>
            <p className="text-body-md font-body-md text-on-surface-variant leading-relaxed">
              {copy.subtitle}
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3 bg-surface-container-lowest p-3.5 rounded-xl border border-outline-variant/25 custom-shadow">
                <span className="material-symbols-outlined text-secondary text-2xl mt-0.5 shrink-0">
                  location_on
                </span>
                <div>
                  <div className="text-xs font-label-lg font-bold text-primary">
                    {copy.addressLabel}
                  </div>
                  <div className="text-xs font-body-sm text-on-surface-variant mt-0.5">
                    {addressDisplay}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-surface-container-lowest p-3.5 rounded-xl border border-outline-variant/25 custom-shadow">
                <span className="material-symbols-outlined text-secondary text-2xl mt-0.5 shrink-0">
                  call
                </span>
                <div>
                  <div className="text-xs font-label-lg font-bold text-primary">
                    {copy.phoneLabel}
                  </div>
                  <a
                    href={phoneHref}
                    className="text-xs font-body-sm text-on-surface-variant hover:text-secondary transition-colors mt-0.5 block tabular-nums"
                    dir="ltr"
                  >
                    {phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-surface-container-lowest p-3.5 rounded-xl border border-outline-variant/25 custom-shadow">
                <span className="material-symbols-outlined text-secondary text-2xl mt-0.5 shrink-0">
                  mail
                </span>
                <div>
                  <div className="text-xs font-label-lg font-bold text-primary">
                    {copy.emailLabel}
                  </div>
                  <a
                    href={`mailto:${emailDisplay}`}
                    className="text-xs font-body-sm text-on-surface-variant hover:text-secondary transition-colors mt-0.5 block"
                    dir="ltr"
                  >
                    {emailDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-surface-container-lowest p-3.5 rounded-xl border border-outline-variant/25 custom-shadow">
                <span className="material-symbols-outlined text-secondary text-2xl mt-0.5 shrink-0">
                  schedule
                </span>
                <div>
                  <div className="text-xs font-label-lg font-bold text-primary">
                    {copy.hoursLabel}
                  </div>
                  <div className="text-xs font-body-sm text-on-surface-variant mt-0.5">
                    {copy.hoursValue}
                  </div>
                </div>
              </div>
            </div>

            {/* Social Direct Connections */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 pt-2">
              <a
                className="inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 min-h-[44px] py-2.5 rounded-lg bg-secondary-fixed/40 text-primary hover:bg-secondary-fixed/60 font-label-md text-xs transition-colors font-bold whitespace-nowrap"
                href={whatsappUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span className="material-symbols-outlined text-lg">chat</span>
                <span>{copy.whatsappCta}</span>
              </a>
              <a
                className="inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 min-h-[44px] py-2.5 rounded-lg bg-[#0A66C2]/10 text-[#0A66C2] hover:bg-[#0A66C2]/20 font-label-md text-xs transition-colors whitespace-nowrap"
                href={linkedinUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                <span>{copy.linkedinCta}</span>
              </a>
              <a
                className="inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 min-h-[44px] py-2.5 rounded-lg bg-[#E4405F]/10 text-[#C13584] hover:bg-[#E4405F]/20 font-label-md text-xs transition-colors whitespace-nowrap"
                href={instagramUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
                </svg>
                <span>{copy.instagramCta}</span>
              </a>
              <a
                className="inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 min-h-[44px] py-2.5 rounded-lg bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2]/20 font-label-md text-xs transition-colors whitespace-nowrap"
                href={facebookUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
                </svg>
                <span>{copy.facebookCta}</span>
              </a>
            </div>
          </div>

          {/* Contact / Registration Form Box */}
          <div className="lg:col-span-7 bg-surface-container-lowest p-5 sm:p-8 rounded-2xl border border-outline-variant/35 custom-shadow-lg">
            <div className="mb-6">
              <h3 className="text-headline-sm font-headline-sm text-primary">
                {copy.formTitle}
              </h3>
              <p className="text-body-sm font-body-sm text-outline mt-1">{copy.formSubtitle}</p>
            </div>

            {submittedRecord ? (
              <div
                role="status"
                className="rounded-xl bg-secondary-fixed/25 border border-secondary/30 p-6 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-2xl">check_circle</span>
                  </span>
                  <div>
                    <h4 className="text-headline-sm font-headline-sm text-primary">
                      {submittedRecord.kind === 'registration'
                        ? copy.programSuccessTitle
                        : copy.successTitle}
                    </h4>
                    <p className="text-body-sm font-body-sm text-on-surface-variant">
                      {submittedRecord.kind === 'registration'
                        ? copy.programSuccessBody
                        : copy.successBody}
                    </p>
                  </div>
                </div>

                <div className="bg-surface-container-lowest rounded-lg p-4 border border-outline-variant/30 text-xs font-body-sm space-y-1.5 text-on-surface-variant">
                  <div>
                    <strong className="text-primary">{copy.fullNameLabel.replace(' *', '')}:</strong>{' '}
                    {submittedRecord.name}
                  </div>
                  <div>
                    <strong className="text-primary">{copy.emailFieldLabel.replace(' *', '')}:</strong>{' '}
                    <span dir="ltr">{submittedRecord.email}</span>
                  </div>
                  <div>
                    <strong className="text-primary">{copy.phoneFieldLabel.replace(' *', '')}:</strong>{' '}
                    <span dir="ltr">{submittedRecord.phone}</span>
                  </div>
                  <div>
                    <strong className="text-primary">
                      {(submittedRecord.kind === 'registration'
                        ? copy.programSelectLabel
                        : copy.domainLabel
                      ).replace(' *', '')}
                      :
                    </strong>{' '}
                    {submittedRecord.targetTitle}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSubmittedRecord(null)}
                  className="inline-flex items-center gap-2 bg-primary-container hover:bg-primary text-on-primary px-5 py-2.5 rounded-lg font-label-lg text-sm transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg">add_circle</span>
                  <span>{copy.submitAnother}</span>
                </button>
              </div>
            ) : (
              <form className="space-y-4" id="leadForm" onSubmit={handleSubmit} noValidate>
                <div>
                  <span className="block text-xs font-label-lg font-semibold text-primary mb-1.5">
                    {copy.requestTypeLabel}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-surface-container rounded-lg border border-outline-variant/30">
                    <button
                      type="button"
                      onClick={() => {
                        setRequestMode('contact');
                        setErrorMsg('');
                      }}
                      className={`min-h-[40px] px-3 text-xs font-label-md rounded-md transition-colors cursor-pointer ${
                        requestMode === 'contact'
                          ? 'bg-surface-container-lowest text-primary font-bold shadow-sm'
                          : 'text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      {copy.generalInquiryType}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRequestMode('registration');
                        setErrorMsg('');
                        if (!selectedProgramId && openPrograms.length > 0) {
                          onChangeProgramId(openPrograms[0].id);
                        }
                      }}
                      className={`min-h-[40px] px-3 text-xs font-label-md rounded-md transition-colors cursor-pointer ${
                        requestMode === 'registration'
                          ? 'bg-surface-container-lowest text-primary font-bold shadow-sm'
                          : 'text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      {copy.programRegistrationType}
                      {openPrograms.length > 0 ? ` (${openPrograms.length})` : ''}
                    </button>
                  </div>
                </div>

                {requestMode === 'registration' && openPrograms.length === 0 && (
                  <div className="rounded-lg bg-surface-container border border-outline-variant/40 px-4 py-3 text-xs font-body-sm text-on-surface-variant leading-relaxed">
                    {copy.noOpenProgramsNotice}
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-lg bg-error-container text-on-error-container px-4 py-3 text-xs font-label-md"
                  >
                    <span className="material-symbols-outlined text-lg shrink-0">error</span>
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div>
                    <label
                      className="block text-xs font-label-lg font-semibold text-primary mb-1.5"
                      htmlFor="fullName"
                    >
                      {copy.fullNameLabel}
                    </label>
                    <div className="relative">
                      <input
                        id="fullName"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={copy.fullNamePlaceholder}
                        className={`w-full h-11 px-3.5 ${
                          lang === 'ar' ? 'pr-10' : 'pl-10'
                        } text-body-sm bg-surface-container-lowest border border-outline-variant/50 rounded-lg focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all text-on-surface`}
                      />
                      <span
                        className={`material-symbols-outlined absolute ${
                          lang === 'ar' ? 'right-3' : 'left-3'
                        } top-2.5 text-outline text-xl pointer-events-none`}
                      >
                        person
                      </span>
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      className="block text-xs font-label-lg font-semibold text-primary mb-1.5"
                      htmlFor="emailAddress"
                    >
                      {copy.emailFieldLabel}
                    </label>
                    <div className="relative">
                      <input
                        id="emailAddress"
                        type="email"
                        required
                        dir="ltr"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={copy.emailFieldPlaceholder}
                        className={`w-full h-11 px-3.5 ${
                          lang === 'ar' ? 'pl-10 text-right' : 'pr-10 text-left'
                        } text-body-sm bg-surface-container-lowest border border-outline-variant/50 rounded-lg focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all text-on-surface`}
                      />
                      <span
                        className={`material-symbols-outlined absolute ${
                          lang === 'ar' ? 'left-3' : 'right-3'
                        } top-2.5 text-outline text-xl pointer-events-none`}
                      >
                        mail
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Phone Number */}
                  <div>
                    <label
                      className="block text-xs font-label-lg font-semibold text-primary mb-1.5"
                      htmlFor="phoneNumber"
                    >
                      {copy.phoneFieldLabel}
                    </label>
                    <div className="relative">
                      <input
                        id="phoneNumber"
                        type="tel"
                        required
                        dir="ltr"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder={copy.phoneFieldPlaceholder}
                        className={`w-full h-11 px-3.5 ${
                          lang === 'ar' ? 'pl-10 text-right' : 'pr-10 text-left'
                        } text-body-sm bg-surface-container-lowest border border-outline-variant/50 rounded-lg focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all text-on-surface`}
                      />
                      <span
                        className={`material-symbols-outlined absolute ${
                          lang === 'ar' ? 'left-3' : 'right-3'
                        } top-2.5 text-outline text-xl pointer-events-none`}
                      >
                        phone
                      </span>
                    </div>
                  </div>

                  {/* Program or Training Domain */}
                  {requestMode === 'registration' && openPrograms.length > 0 ? (
                    <div>
                      <label
                        className="block text-xs font-label-lg font-semibold text-primary mb-1.5"
                        htmlFor="programSelect"
                      >
                        {copy.programSelectLabel}
                      </label>
                      <select
                        id="programSelect"
                        required
                        value={selectedProgramId ?? ''}
                        onChange={(e) =>
                          onChangeProgramId(e.target.value ? Number(e.target.value) : null)
                        }
                        className="w-full h-11 px-3.5 text-body-sm bg-surface-container-lowest border border-outline-variant/50 rounded-lg focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all text-on-surface"
                      >
                        <option disabled value="">
                          {copy.programSelectPlaceholder}
                        </option>
                        {openPrograms.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label
                        className="block text-xs font-label-lg font-semibold text-primary mb-1.5"
                        htmlFor="serviceType"
                      >
                        {copy.domainLabel}
                      </label>
                      <select
                        id="serviceType"
                        required
                        value={selectedDomainValue}
                        onChange={(e) => onChangeDomainValue(e.target.value)}
                        className="w-full h-11 px-3.5 text-body-sm bg-surface-container-lowest border border-outline-variant/50 rounded-lg focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all text-on-surface"
                      >
                        <option disabled value="">
                          {copy.domainPlaceholder}
                        </option>
                        {fieldOptions.map((d) => (
                          <option key={d.value} value={d.value}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* City / Location Area */}
                <div>
                  <label
                    className="block text-xs font-label-lg font-semibold text-primary mb-1.5"
                    htmlFor="locationArea"
                  >
                    {copy.locationLabel}
                  </label>
                  <input
                    id="locationArea"
                    type="text"
                    value={locationArea}
                    onChange={(e) => setLocationArea(e.target.value)}
                    placeholder={copy.locationPlaceholder}
                    className="w-full h-11 px-3.5 text-body-sm bg-surface-container-lowest border border-outline-variant/50 rounded-lg focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all text-on-surface"
                  />
                </div>

                {/* Message Text */}
                <div>
                  <label
                    className="block text-xs font-label-lg font-semibold text-primary mb-1.5"
                    htmlFor="userMessage"
                  >
                    {copy.messageLabel}
                  </label>
                  <textarea
                    id="userMessage"
                    rows={3}
                    value={userMessage}
                    onChange={(e) => setUserMessage(e.target.value)}
                    placeholder={copy.messagePlaceholder}
                    className="w-full p-3 text-body-sm bg-surface-container-lowest border border-outline-variant/50 rounded-lg focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all text-on-surface resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || (requestMode === 'registration' && openPrograms.length === 0)}
                  className="w-full h-12 bg-primary-container hover:bg-primary disabled:opacity-60 text-on-primary font-label-lg rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-[0.99] cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>
                    {submitting
                      ? copy.submittingBtn
                      : requestMode === 'registration'
                        ? copy.submitRegistrationBtn
                        : copy.submitBtn}
                  </span>
                  <span className="material-symbols-outlined text-xl">send</span>
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] font-label-sm text-outline pt-1">
                  <span className="material-symbols-outlined text-[15px]">lock</span>
                  <span>{copy.privacyNote}</span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
