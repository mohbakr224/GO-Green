import { useEffect } from 'react';
import { Language } from '../data/content';

interface LegalModalProps {
  type: 'privacy' | 'terms' | null;
  lang: Language;
  onClose: () => void;
}

export function LegalModal({ type, lang, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!type) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [type, onClose]);

  if (!type) return null;

  const isPrivacy = type === 'privacy';
  const title =
    lang === 'ar'
      ? isPrivacy
        ? 'سياسة الخصوصية'
        : 'الشروط والأحكام'
      : isPrivacy
      ? 'Privacy Policy'
      : 'Terms & Conditions';

  const paragraphs =
    lang === 'ar'
      ? isPrivacy
        ? [
            'تلتزم منصة GO GREEN للتدريب وتنمية المهارات الخضراء بحماية سرية وخصوصية كافة البيانات المقدمة عبر نماذج التسجيل والتواصل.',
            'تُستخدم بيانات المتدربين (الاسم الكامل، رقم الهاتف، الاهتمامات التدريبية، والجهة) حصراً للتواصل وتنسيق المواعيد الخاصة بالبرامج التدريبية وورش العمل في صنعاء.',
            'لا تقوم المنصة ببيع أو مشاركة أي بيانات شخصية مع جهات خارجية، ويمكن للمتدربين طلب تحديث أو حذف بياناتهم في أي وقت عبر البريد الإلكتروني الرسمي info@gogreen-ye.com.',
          ]
        : [
            'يخضع التسجيل في برامج منصة GO GREEN التدريبية للمواعيد المحددة والمقاعد المتاحة لكل مسار تطبيقي.',
            'تُمنح شهادات إتمام التدريب بناءً على الحضور الفعلي واستيفاء متطلبات التطبيق العملي ومشاريع التخرج الخاصة بكل مجال.',
            'تعود حقوق المواد التدريبية والأدلة التطبيقية لمنصة GO GREEN، ويُسمح باستخدامها لأغراض التعلم والممارسة المهنية الشخصية.',
          ]
      : isPrivacy
      ? [
          'GO GREEN is committed to safeguarding the confidentiality and privacy of all information submitted through our training registration and inquiry forms.',
          'Participant details (full name, phone number, selected training domain, and organization) are used solely to coordinate program enrollment and schedules in Sana\'a.',
          'We never sell or share personal information with third parties. You may request updates or removal of your records at any time via info@gogreen-ye.com.',
        ]
      : [
          'Enrollment in GO GREEN training programs is subject to cohort schedules and seat availability for each applied track.',
          'Completion certificates are awarded based on active attendance and completion of practical workshop deliverables.',
          'All training handbooks and applied toolkits remain the intellectual property of GO GREEN and are licensed for personal learning and sustainable professional practice.',
        ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-8 custom-shadow-lg space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-outline-variant/20 pb-3">
          <h3 id="legal-modal-title" className="text-headline-sm font-headline-sm text-primary">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <div className="space-y-3 text-body-sm font-body-sm text-on-surface-variant leading-relaxed">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] bg-primary-container hover:bg-primary text-on-primary px-5 py-2 rounded-lg font-label-md text-xs transition-colors cursor-pointer"
          >
            {lang === 'ar' ? 'حسناً' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
