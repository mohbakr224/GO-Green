import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { Language } from '../data/content';
import {
  AdminContactItem,
  AdminFieldItem,
  AdminOverview,
  AdminProgramItem,
  AdminRegistrationItem,
  AdminSectionItem,
  AdminSiteSettings,
  createAdminField,
  createAdminProgram,
  deleteAdminInquiry,
  deleteAdminProgram,
  fetchAdminBootstrap,
  InquiryStatus,
  loginAdmin,
  logoutAdmin,
  saveAdminSection,
  saveAdminSiteSettings,
  updateAdminField,
  updateAdminInquiry,
  updateAdminProgram,
} from '../services/api';
import { GoGreenLogo } from './Header';

interface AdminPageProps {
  lang: Language;
  onToggleLang: () => void;
  onExitAdmin: () => void;
  onContentUpdated: () => void;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
}

type AdminTab = 'overview' | 'inbox' | 'programs' | 'fields' | 'content';

const ADMIN_COPY = {
  ar: {
    badge: 'لوحة التحكم',
    backToSite: 'العودة للموقع',
    signOut: 'تسجيل الخروج',
    langSwitch: 'EN',
    auth: {
      loginTitle: 'تسجيل دخول الإدارة',
      loginSubtitle:
        'سجّل الدخول ببيانات المشرف للتحكم المباشر في الرسائل، البرامج، والمحتوى.',
      usernameLabel: 'اسم المستخدم',
      passwordLabel: 'كلمة المرور',
      loginBtn: 'دخول للوحة التحكم',
      signingIn: 'جارٍ التحقق من الخادم...',
    },
    tabs: {
      overview: 'نظرة عامة',
      inbox: 'الرسائل والتسجيلات',
      programs: 'البرامج التدريبية',
      fields: 'المجالات التدريبية',
      content: 'إعدادات ومحتوى الموقع',
    },
    overview: {
      fieldsCount: 'المجالات التدريبية',
      programsCount: 'البرامج التدريبية',
      openProgramsSub: 'برامج منشورة ومفتوحة',
      contactsCount: 'رسائل التواصل',
      registrationsCount: 'تسجيلات البرامج',
      newItemsSub: 'جديدة بانتظار المتابعة',
      backendCardTitle: 'متصل مباشرة بقاعدة البيانات',
      backendCardBody:
        'جميع التغييرات والرسائل والتسجيلات تُقرأ وتُحفظ مباشرة في قاعدة بيانات الموقع.',
      signedInAs: 'المشرف الحالي:',
      openSystemAdmin: 'لوحة النظام المتقدمة',
      openApiDocs: 'توثيق API',
      refreshData: 'تحديث البيانات',
    },
    inbox: {
      contactsTab: 'رسائل التواصل',
      registrationsTab: 'تسجيلات البرامج',
      searchPlaceholder: 'ابحث بالاسم أو البريد أو الهاتف أو الرسالة...',
      emptyContacts: 'لا توجد رسائل تواصل في قاعدة البيانات.',
      emptyRegistrations: 'لا توجد طلبات تسجيل برامج في قاعدة البيانات.',
      emptyFiltered: 'لا توجد سجلات مطابقة للفلتر أو البحث الحالي.',
      resetFilters: 'عرض الكل',
      filterAll: 'الكل',
      statusNew: 'جديد',
      statusContacted: 'تم التواصل',
      statusDone: 'مكتمل',
      delete: 'حذف',
      programLabel: 'البرنامج',
      notesLabel: 'ملاحظات',
      confirmDeleteTitle: 'تأكيد حذف السجل',
      confirmDelete: 'هل تريد حذف هذا السجل نهائياً من قاعدة البيانات؟',
      confirmDeleteBtn: 'نعم، احذف نهائياً',
      cancelDeleteBtn: 'إلغاء',
      deletingBtn: 'جارٍ الحذف...',
      deletedMsg: 'تم حذف السجل بنجاح.',
      cols: {
        id: 'رقم',
        name: 'الاسم',
        email: 'البريد الإلكتروني',
        phone: 'رقم الهاتف',
        fieldOrProgram: 'المجال / البرنامج',
        location: 'المدينة / الجهة',
        details: 'الرسالة / الملاحظات',
        date: 'التاريخ',
        status: 'الحالة',
        actions: 'إجراء',
      },
    },
    programs: {
      addTitle: 'إضافة برنامج تدريبي جديد',
      editTitle: 'تعديل البرنامج التدريبي',
      fieldLabel: 'المجال التدريبي',
      titleAr: 'عنوان البرنامج (عربي)',
      titleEn: 'عنوان البرنامج (إنجليزي)',
      descAr: 'الوصف (عربي)',
      descEn: 'الوصف (إنجليزي)',
      trainerAr: 'المدرب (عربي)',
      trainerEn: 'المدرب (إنجليزي)',
      startDate: 'تاريخ البدء',
      durationAr: 'المدة (عربي)',
      durationEn: 'المدة (إنجليزي)',
      mode: 'نظام التدريب',
      modeInPerson: 'حضوري',
      modeOnline: 'عن بُعد',
      modeHybrid: 'مدمج',
      locationAr: 'المكان (عربي)',
      locationEn: 'المكان (إنجليزي)',
      price: 'الرسوم (اختياري)',
      imageLabel: 'صورة البرنامج (اختياري)',
      imageHint: 'JPG أو PNG أو WebP أو GIF (بحد أقصى 5 ميجابايت)',
      chooseImage: 'اختيار صورة',
      changeImage: 'تغيير الصورة',
      removeImage: 'إزالة الصورة',
      imageTooLarge: 'حجم الصورة يجب ألا يتجاوز 5 ميجابايت.',
      invalidImageType: 'يرجى اختيار صورة بصيغة JPG أو PNG أو WebP أو GIF.',
      openReg: 'التسجيل مفتوح',
      published: 'منشور على الموقع',
      saveBtn: 'حفظ في قاعدة البيانات',
      cancelEdit: 'إلغاء التعديل',
      listTitle: 'البرامج في قاعدة البيانات',
      emptyList: 'لا توجد برامج مسجلة حالياً. أضف أول برنامج من النموذج أعلاه.',
      edit: 'تعديل',
      delete: 'حذف',
      confirmDeleteTitle: 'تأكيد حذف البرنامج',
      confirmDelete: 'هل تريد حذف هذا البرنامج نهائياً؟',
      confirmDeleteBtn: 'نعم، احذف البرنامج',
      cancelDeleteBtn: 'إلغاء',
      deletingBtn: 'جارٍ الحذف...',
      deletedMsg: 'تم حذف البرنامج بنجاح.',
    },
    fields: {
      addOrEditTitle: 'إضافة أو تعديل مجال تدريبي',
      editModeNote: 'تعديل المجال:',
      cancelEdit: 'إلغاء التعديل',
      slugLabel: 'المعرّف (Slug)',
      titleAr: 'اسم المجال (عربي)',
      titleEn: 'اسم المجال (إنجليزي)',
      summaryAr: 'الملخص (عربي)',
      summaryEn: 'الملخص (إنجليزي)',
      orderLabel: 'الترتيب',
      published: 'منشور',
      saveBtn: 'حفظ المجال',
      listTitle: 'المجالات التدريبية المسجلة',
      edit: 'تعديل',
    },
    content: {
      settingsTitle: 'إعدادات التواصل والروابط',
      whatsapp: 'واتساب / الهاتف',
      email: 'البريد الإلكتروني',
      addressAr: 'العنوان (عربي)',
      addressEn: 'العنوان (إنجليزي)',
      footerAr: 'نص التذييل (عربي)',
      footerEn: 'نص التذييل (إنجليزي)',
      linkedin: 'LinkedIn',
      instagram: 'Instagram',
      facebook: 'Facebook',
      saveSettings: 'حفظ الإعدادات',
      sectionsTitle: 'نصوص الأقسام الرئيسية',
      sectionLabels: {
        hero: 'القسم الرئيسي (Hero)',
        about: 'من نحن (About)',
        vision: 'الرؤية (Vision)',
        mission: 'الرسالة (Mission)',
      },
      titleAr: 'العنوان (عربي)',
      titleEn: 'العنوان (إنجليزي)',
      bodyAr: 'النص (عربي)',
      bodyEn: 'النص (إنجليزي)',
      published: 'منشور',
      saveSection: 'حفظ القسم',
      savedMsg: 'تم حفظ التغييرات بنجاح.',
    },
  },
  en: {
    badge: 'Admin Console',
    backToSite: 'Back to Website',
    signOut: 'Sign Out',
    langSwitch: 'عربي',
    auth: {
      loginTitle: 'Admin Sign In',
      loginSubtitle:
        'Sign in with your administrator username and password to manage messages, programs, fields, and site content directly.',
      usernameLabel: 'Username',
      passwordLabel: 'Password',
      loginBtn: 'Sign In',
      signingIn: 'Verifying credentials...',
    },
    tabs: {
      overview: 'Overview',
      inbox: 'Inbox & Registrations',
      programs: 'Programs',
      fields: 'Training Fields',
      content: 'Site Settings & Content',
    },
    overview: {
      fieldsCount: 'Training Fields',
      programsCount: 'Training Programs',
      openProgramsSub: 'published & open',
      contactsCount: 'Contact Messages',
      registrationsCount: 'Registrations',
      newItemsSub: 'new awaiting follow-up',
      backendCardTitle: 'Connected Live to Database',
      backendCardBody:
        'All inquiries, registrations, programs, fields, and site content read from and write directly to the live database.',
      signedInAs: 'Signed in as:',
      openSystemAdmin: 'Advanced Admin',
      openApiDocs: 'API Docs',
      refreshData: 'Refresh Data',
    },
    inbox: {
      contactsTab: 'Contact Messages',
      registrationsTab: 'Program Registrations',
      searchPlaceholder: 'Search by name, email, phone, or message...',
      emptyContacts: 'No contact messages found in the database.',
      emptyRegistrations: 'No program registrations found in the database.',
      emptyFiltered: 'No records match the current status filter or search.',
      resetFilters: 'Show All',
      filterAll: 'All',
      statusNew: 'New',
      statusContacted: 'Contacted',
      statusDone: 'Done',
      delete: 'Delete',
      programLabel: 'Program',
      notesLabel: 'Notes',
      confirmDeleteTitle: 'Confirm Deletion',
      confirmDelete: 'Delete this record permanently?',
      confirmDeleteBtn: 'Delete Permanently',
      cancelDeleteBtn: 'Cancel',
      deletingBtn: 'Deleting...',
      deletedMsg: 'Record deleted successfully.',
      cols: {
        id: 'ID',
        name: 'Name',
        email: 'Email',
        phone: 'Phone',
        fieldOrProgram: 'Field / Program',
        location: 'City / Entity',
        details: 'Message / Notes',
        date: 'Date',
        status: 'Status',
        actions: 'Action',
      },
    },
    programs: {
      addTitle: 'Add Training Program',
      editTitle: 'Edit Training Program',
      fieldLabel: 'Training Field',
      titleAr: 'Program Title (Arabic)',
      titleEn: 'Program Title (English)',
      descAr: 'Description (Arabic)',
      descEn: 'Description (English)',
      trainerAr: 'Trainer (Arabic)',
      trainerEn: 'Trainer (English)',
      startDate: 'Start Date',
      durationAr: 'Duration (Arabic)',
      durationEn: 'Duration (English)',
      mode: 'Delivery Mode',
      modeInPerson: 'In person',
      modeOnline: 'Online',
      modeHybrid: 'Hybrid',
      locationAr: 'Location (Arabic)',
      locationEn: 'Location (English)',
      price: 'Price (Optional)',
      imageLabel: 'Program Image (Optional)',
      imageHint: 'JPG, PNG, WebP, or GIF (max 5 MB)',
      chooseImage: 'Choose Image',
      changeImage: 'Change Image',
      removeImage: 'Remove Image',
      imageTooLarge: 'Image file size must be 5 MB or less.',
      invalidImageType: 'Please select a JPG, PNG, WebP, or GIF image.',
      openReg: 'Registration Open',
      published: 'Published',
      saveBtn: 'Save Program',
      cancelEdit: 'Cancel Edit',
      listTitle: 'Training Programs',
      emptyList: 'No programs yet. Use the form above to publish one.',
      edit: 'Edit',
      delete: 'Delete',
      confirmDeleteTitle: 'Confirm Program Deletion',
      confirmDelete: 'Delete this program permanently?',
      confirmDeleteBtn: 'Delete Program',
      cancelDeleteBtn: 'Cancel',
      deletingBtn: 'Deleting...',
      deletedMsg: 'Program deleted successfully.',
    },
    fields: {
      addOrEditTitle: 'Add or Update Training Field',
      editModeNote: 'Editing field:',
      cancelEdit: 'Cancel Edit',
      slugLabel: 'Slug',
      titleAr: 'Title (Arabic)',
      titleEn: 'Title (English)',
      summaryAr: 'Summary (Arabic)',
      summaryEn: 'Summary (English)',
      orderLabel: 'Order',
      published: 'Published',
      saveBtn: 'Save Field',
      listTitle: 'Training Fields',
      edit: 'Edit',
    },
    content: {
      settingsTitle: 'Site Settings & Links',
      whatsapp: 'WhatsApp / Phone',
      email: 'Email Address',
      addressAr: 'Address (Arabic)',
      addressEn: 'Address (English)',
      footerAr: 'Footer Tagline (Arabic)',
      footerEn: 'Footer Tagline (English)',
      linkedin: 'LinkedIn',
      instagram: 'Instagram',
      facebook: 'Facebook',
      saveSettings: 'Save Settings',
      sectionsTitle: 'Main Page Sections',
      sectionLabels: {
        hero: 'Hero Section',
        about: 'About Us',
        vision: 'Vision',
        mission: 'Mission',
      },
      titleAr: 'Title (Arabic)',
      titleEn: 'Title (English)',
      bodyAr: 'Body (Arabic)',
      bodyEn: 'Body (English)',
      published: 'Published',
      saveSection: 'Save Section',
      savedMsg: 'Changes saved successfully.',
    },
  },
} as const;

function parseContactMessageParts(rawMessage: string): {
  field: string;
  location: string;
  body: string;
} {
  const lines = rawMessage
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let field = '';
  let location = '';
  const bodyLines: string[] = [];

  for (const line of lines) {
    const fieldMatch = line.match(
      /^(?:مجال التدريب المطلوب|Requested Training Field|Training Field)\s*[:：]\s*(.+)$/i
    );
    if (fieldMatch && !field) {
      field = fieldMatch[1].trim();
      continue;
    }

    const locMatch = line.match(
      /^(?:المدينة\s*\/\s*الجهة[^:：]*|City\s*\/\s*Organization[^:：]*)\s*[:：]\s*(.+)$/i
    );
    if (locMatch && !location) {
      location = locMatch[1].trim();
      continue;
    }

    bodyLines.push(line);
  }

  return {
    field,
    location,
    body: bodyLines.join('\n'),
  };
}

export function AdminPage({
  lang,
  onToggleLang,
  onExitAdmin,
  onContentUpdated,
  adminToken,
  onSetAdminToken,
}: AdminPageProps) {
  const copy = ADMIN_COPY[lang];
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [contacts, setContacts] = useState<AdminContactItem[]>([]);
  const [registrations, setRegistrations] = useState<AdminRegistrationItem[]>([]);
  const [inboxMode, setInboxMode] = useState<'contacts' | 'registrations'>('contacts');
  const [inboxStatusFilter, setInboxStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [inboxSearch, setInboxSearch] = useState('');

  const [fields, setFields] = useState<AdminFieldItem[]>([]);
  const [programs, setPrograms] = useState<AdminProgramItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<AdminSiteSettings | null>(null);
  const [sections, setSections] = useState<AdminSectionItem[]>([]);

  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    type: 'contact' | 'registration' | 'program';
    id: number;
    label: string;
  } | null>(null);
  const [deletingItem, setDeletingItem] = useState(false);

  // Program Form
  const [editingProgramId, setEditingProgramId] = useState<number | null>(null);
  const [programImageDataUrl, setProgramImageDataUrl] = useState<string | null>(null);
  const [programImageFilename, setProgramImageFilename] = useState<string>('');
  const [programExistingImageUrl, setProgramExistingImageUrl] = useState<string>('');
  const [programClearImage, setProgramClearImage] = useState<boolean>(false);
  const [progForm, setProgForm] = useState({
    field_id: '',
    title_ar: '',
    title_en: '',
    description_ar: '',
    description_en: '',
    trainer_ar: '',
    trainer_en: '',
    start_date: '',
    duration_ar: '',
    duration_en: '',
    mode: 'in_person' as 'in_person' | 'online' | 'hybrid',
    location_ar: '',
    location_en: '',
    price: '',
    registration_open: true,
    is_published: true,
  });

  // Field Form
  const [editingFieldId, setEditingFieldId] = useState<number | null>(null);
  const [fieldForm, setFieldForm] = useState({
    slug: '',
    title_ar: '',
    title_en: '',
    summary_ar: '',
    summary_en: '',
    order: 1,
    is_published: true,
  });

  const loadDashboardData = useCallback(async () => {
    if (!adminToken) return;
    setLoadingData(true);
    setErrorMsg(null);
    try {
      const data = await fetchAdminBootstrap(adminToken, lang);
      setOverview(data.overview);
      setContacts(data.contacts);
      setRegistrations(data.registrations);
      setFields(data.fields);
      setPrograms(data.programs);
      setSiteSettings(data.settings);
      setSections(data.sections);

      setProgForm((prev) => ({
        ...prev,
        field_id: prev.field_id || (data.fields[0] ? String(data.fields[0].id) : ''),
      }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load dashboard data';
      if (msg.toLowerCase().includes('authentication') || msg.toLowerCase().includes('expired')) {
        onSetAdminToken(null);
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoadingData(false);
    }
  }, [adminToken, lang, onSetAdminToken]);

  useEffect(() => {
    if (adminToken) {
      loadDashboardData();
    }
  }, [adminToken, loadDashboardData]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await loginAdmin(username, password, lang);
      onSetAdminToken(res.token);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    if (adminToken) {
      try {
        await logoutAdmin(adminToken);
      } catch {
        // ignore
      }
    }
    onSetAdminToken(null);
  };

  const handleChangeInquiryStatus = async (
    kind: 'contact' | 'registration',
    id: number,
    status: InquiryStatus
  ) => {
    if (!adminToken) return;
    setErrorMsg(null);
    try {
      await updateAdminInquiry(adminToken, kind, id, { status });
      await loadDashboardData();
      setFeedbackMsg(copy.content.savedMsg);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update inquiry');
    }
  };

  useEffect(() => {
    if (!pendingDelete || deletingItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPendingDelete(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingDelete, deletingItem]);

  const requestDeleteInquiry = (
    kind: 'contact' | 'registration',
    id: number,
    label: string
  ) => {
    if (!adminToken) return;
    setPendingDelete({ type: kind, id, label });
  };

  const handleConfirmDelete = async () => {
    if (!adminToken || !pendingDelete || deletingItem) return;
    setDeletingItem(true);
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      if (pendingDelete.type === 'program') {
        await deleteAdminProgram(adminToken, pendingDelete.id);
        if (editingProgramId === pendingDelete.id) {
          resetProgramForm();
        }
        await loadDashboardData();
        onContentUpdated();
        setFeedbackMsg(copy.programs.deletedMsg);
      } else {
        await deleteAdminInquiry(adminToken, pendingDelete.type, pendingDelete.id);
        await loadDashboardData();
        setFeedbackMsg(copy.inbox.deletedMsg);
      }
      setPendingDelete(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete record');
      setPendingDelete(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setDeletingItem(false);
    }
  };

  const resetProgramForm = () => {
    setEditingProgramId(null);
    setProgramImageDataUrl(null);
    setProgramImageFilename('');
    setProgramExistingImageUrl('');
    setProgramClearImage(false);
    setProgForm({
      field_id: fields[0] ? String(fields[0].id) : '',
      title_ar: '',
      title_en: '',
      description_ar: '',
      description_en: '',
      trainer_ar: '',
      trainer_en: '',
      start_date: '',
      duration_ar: '',
      duration_en: '',
      mode: 'in_person',
      location_ar: '',
      location_en: '',
      price: '',
      registration_open: true,
      is_published: true,
    });
  };

  const handleProgramImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setErrorMsg(copy.programs.invalidImageType);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg(copy.programs.imageTooLarge);
      return;
    }

    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProgramImageDataUrl(reader.result);
        setProgramImageFilename(file.name);
        setProgramClearImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProgram = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSaving(true);
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      const payload = {
        ...progForm,
        image_data_url: programImageDataUrl,
        image_filename: programImageFilename,
        clear_image: programClearImage,
      };
      if (editingProgramId) {
        await updateAdminProgram(adminToken, editingProgramId, payload);
      } else {
        await createAdminProgram(adminToken, payload);
      }
      resetProgramForm();
      await loadDashboardData();
      onContentUpdated();
      setFeedbackMsg(copy.content.savedMsg);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save program');
    } finally {
      setSaving(false);
    }
  };

  const requestDeleteProgram = (id: number, label: string) => {
    if (!adminToken) return;
    setPendingDelete({ type: 'program', id, label });
  };

  const resetFieldForm = () => {
    setEditingFieldId(null);
    setFieldForm({
      slug: '',
      title_ar: '',
      title_en: '',
      summary_ar: '',
      summary_en: '',
      order: fields.length + 1,
      is_published: true,
    });
  };

  const handleSaveField = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSaving(true);
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      if (editingFieldId) {
        await updateAdminField(adminToken, editingFieldId, fieldForm);
      } else {
        await createAdminField(adminToken, fieldForm);
      }
      resetFieldForm();
      await loadDashboardData();
      onContentUpdated();
      setFeedbackMsg(copy.content.savedMsg);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save field');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken || !siteSettings) return;
    setSaving(true);
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      await saveAdminSiteSettings(adminToken, siteSettings);
      await loadDashboardData();
      onContentUpdated();
      setFeedbackMsg(copy.content.savedMsg);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSection = async (sec: AdminSectionItem) => {
    if (!adminToken) return;
    setSaving(true);
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      await saveAdminSection(adminToken, sec.id, {
        key: sec.key,
        title_ar: sec.title_ar,
        title_en: sec.title_en,
        body_ar: sec.body_ar,
        body_en: sec.body_en,
        is_published: sec.is_published,
      });
      await loadDashboardData();
      onContentUpdated();
      setFeedbackMsg(copy.content.savedMsg);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save section');
    } finally {
      setSaving(false);
    }
  };

  // ==========================================================
  // AUTH SCREEN (Logs directly into Django Admin)
  // ==========================================================
  if (!adminToken) {
    return (
      <div className="min-h-screen bg-surface-container-low flex flex-col">
        <header className="bg-surface-container-lowest border-b border-outline-variant/30 px-4 sm:px-margin h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GoGreenLogo />
            <span className="px-2.5 py-1 rounded-md bg-secondary-fixed text-on-secondary-fixed text-xs font-label-md">
              {copy.badge}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleLang}
              className="px-3 min-h-[40px] rounded-lg border border-outline-variant/40 text-xs font-label-md text-primary hover:bg-surface-container cursor-pointer"
            >
              {copy.langSwitch}
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-lg bg-primary text-on-primary text-xs font-label-md hover:bg-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">
                {lang === 'ar' ? 'arrow_forward' : 'arrow_back'}
              </span>
              <span>{copy.backToSite}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md bg-surface-container-lowest rounded-2xl border border-outline-variant/30 custom-shadow-lg p-6 sm:p-8 space-y-6">
            <div className="space-y-2 text-center">
              <div className="w-12 h-12 mx-auto rounded-xl bg-primary text-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">admin_panel_settings</span>
              </div>
              <h1 className="text-headline-md font-headline-md text-primary">
                {copy.auth.loginTitle}
              </h1>
              <p className="text-body-sm font-body-sm text-on-surface-variant">
                {copy.auth.loginSubtitle}
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-error-container text-on-error-container text-xs font-label-md">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-label-lg text-on-surface">
                  {copy.auth.usernameLabel}
                </label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  dir="ltr"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm focus:outline-2 focus:outline-secondary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-label-lg text-on-surface">
                  {copy.auth.passwordLabel}
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm focus:outline-2 focus:outline-secondary"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full min-h-[46px] rounded-xl bg-primary-container hover:bg-primary text-on-primary font-label-lg text-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {authSubmitting ? copy.auth.signingIn : copy.auth.loginBtn}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  // ==========================================================
  // AUTHENTICATED ADMIN DASHBOARD
  // ==========================================================
  const query = inboxSearch.trim().toLowerCase();
  const searchedContacts = contacts.filter(
    (c) =>
      !query ||
      c.name.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query) ||
      c.phone.toLowerCase().includes(query) ||
      c.message.toLowerCase().includes(query)
  );
  const searchedRegistrations = registrations.filter(
    (r) =>
      !query ||
      r.name.toLowerCase().includes(query) ||
      r.email.toLowerCase().includes(query) ||
      r.phone.toLowerCase().includes(query) ||
      r.program_title.toLowerCase().includes(query) ||
      r.notes.toLowerCase().includes(query)
  );
  const filteredContacts = searchedContacts.filter(
    (c) => inboxStatusFilter === 'all' || c.status === inboxStatusFilter
  );
  const filteredRegistrations = searchedRegistrations.filter(
    (r) => inboxStatusFilter === 'all' || r.status === inboxStatusFilter
  );
  const activeSearchedList = inboxMode === 'contacts' ? searchedContacts : searchedRegistrations;
  const statusCounts = {
    all: activeSearchedList.length,
    new: activeSearchedList.filter((item) => item.status === 'new').length,
    contacted: activeSearchedList.filter((item) => item.status === 'contacted').length,
    done: activeSearchedList.filter((item) => item.status === 'done').length,
  };
  const hasActiveFilter = inboxStatusFilter !== 'all' || Boolean(query);

  const fieldTitleById = new Map(
    fields.map((f) => [String(f.id), lang === 'ar' ? f.title_ar : f.title_en])
  );

  return (
    <div className="min-h-screen bg-surface-container-low text-on-surface flex flex-col">
      {/* Admin Header */}
      <header className="sticky top-0 z-40 bg-primary text-on-primary border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-margin h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <GoGreenLogo inverted />
            <span className="hidden sm:inline-flex px-2.5 py-1 rounded-md bg-secondary-fixed text-on-secondary-fixed text-xs font-label-md shrink-0">
              {copy.badge}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg bg-white/10 hover:bg-white/20 text-xs font-label-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">language</span>
              <span>{copy.langSwitch}</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg bg-white/10 hover:bg-white/20 text-xs font-label-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">public</span>
              <span className="hidden sm:inline">{copy.backToSite}</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg bg-error/85 hover:bg-error text-on-error text-xs font-label-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span className="hidden sm:inline">{copy.signOut}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-primary-container/80 border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-margin flex items-center gap-1 overflow-x-auto py-1.5">
            {(
              [
                { id: 'overview', icon: 'dashboard', label: copy.tabs.overview },
                {
                  id: 'inbox',
                  icon: 'inbox',
                  label: `${copy.tabs.inbox} (${contacts.length + registrations.length})`,
                },
                { id: 'programs', icon: 'school', label: copy.tabs.programs },
                { id: 'fields', icon: 'category', label: copy.tabs.fields },
                { id: 'content', icon: 'edit_note', label: copy.tabs.content },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setFeedbackMsg(null);
                    setErrorMsg(null);
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 min-h-[40px] rounded-lg text-xs font-label-lg whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-secondary-fixed text-on-secondary-fixed font-bold'
                      : 'text-primary-fixed hover:bg-white/10'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-margin py-6 sm:py-8 space-y-6">
        {feedbackMsg && (
          <div className="p-3.5 rounded-xl bg-secondary-fixed text-on-secondary-fixed text-sm font-label-md border border-secondary/30">
            {feedbackMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-error-container text-on-error-container text-sm font-label-md">
            {errorMsg}
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30 custom-shadow space-y-2">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="text-xs font-label-lg">{copy.overview.fieldsCount}</span>
                  <span className="material-symbols-outlined text-secondary">category</span>
                </div>
                <div className="text-3xl font-display-lg font-extrabold text-primary">
                  {overview?.counts.fields ?? fields.length}
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30 custom-shadow space-y-2">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="text-xs font-label-lg">{copy.overview.programsCount}</span>
                  <span className="material-symbols-outlined text-secondary">school</span>
                </div>
                <div className="text-3xl font-display-lg font-extrabold text-primary">
                  {overview?.counts.programs ?? programs.length}
                </div>
                <div className="text-xs text-on-surface-variant">
                  {overview?.counts.openPrograms ?? 0} {copy.overview.openProgramsSub}
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30 custom-shadow space-y-2">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="text-xs font-label-lg">{copy.overview.contactsCount}</span>
                  <span className="material-symbols-outlined text-secondary">mail</span>
                </div>
                <div className="text-3xl font-display-lg font-extrabold text-primary">
                  {overview?.counts.contacts ?? contacts.length}
                </div>
                <div className="text-xs text-secondary font-label-md">
                  {overview?.counts.newContacts ?? 0} {copy.overview.newItemsSub}
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30 custom-shadow space-y-2">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="text-xs font-label-lg">{copy.overview.registrationsCount}</span>
                  <span className="material-symbols-outlined text-secondary">how_to_reg</span>
                </div>
                <div className="text-3xl font-display-lg font-extrabold text-primary">
                  {overview?.counts.registrations ?? registrations.length}
                </div>
                <div className="text-xs text-secondary font-label-md">
                  {overview?.counts.newRegistrations ?? 0} {copy.overview.newItemsSub}
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/30 custom-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <h2 className="text-headline-sm font-headline-sm text-primary">
                  {copy.overview.backendCardTitle}
                </h2>
                <p className="text-body-sm font-body-sm text-on-surface-variant">
                  {copy.overview.backendCardBody}
                </p>
                {overview?.username && (
                  <p className="text-xs font-label-md text-secondary">
                    {copy.overview.signedInAs} <span dir="ltr">{overview.username}</span>
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  disabled={loadingData}
                  onClick={loadDashboardData}
                  className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-lg border border-outline-variant/50 hover:bg-surface-container text-xs font-label-lg text-primary cursor-pointer disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[18px]">refresh</span>
                  <span>{copy.overview.refreshData}</span>
                </button>
                <a
                  href="https://go-green-api-pb5r.onrender.com/admin/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-lg bg-primary-container hover:bg-primary text-on-primary text-xs font-label-lg"
                >
                  <span>{copy.overview.openSystemAdmin}</span>
                  <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                </a>
                <a
                  href="https://go-green-api-pb5r.onrender.com/api/docs/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-lg bg-secondary-fixed hover:bg-secondary-fixed-dim text-on-secondary-fixed text-xs font-label-lg"
                >
                  <span>{copy.overview.openApiDocs}</span>
                  <span className="material-symbols-outlined text-[16px]">description</span>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* INBOX TAB */}
        {activeTab === 'inbox' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInboxMode('contacts')}
                  className={`px-4 min-h-[42px] rounded-lg text-xs font-label-lg cursor-pointer ${
                    inboxMode === 'contacts'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest border border-outline-variant/40 text-on-surface-variant'
                  }`}
                >
                  {copy.inbox.contactsTab} ({contacts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setInboxMode('registrations')}
                  className={`px-4 min-h-[42px] rounded-lg text-xs font-label-lg cursor-pointer ${
                    inboxMode === 'registrations'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest border border-outline-variant/40 text-on-surface-variant'
                  }`}
                >
                  {copy.inbox.registrationsTab} ({registrations.length})
                </button>
              </div>

              <input
                type="search"
                value={inboxSearch}
                onChange={(e) => setInboxSearch(e.target.value)}
                placeholder={copy.inbox.searchPlaceholder}
                className="w-full sm:w-72 min-h-[42px] px-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-sm focus:outline-2 focus:outline-secondary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: copy.inbox.filterAll, count: statusCounts.all },
                  { id: 'new', label: copy.inbox.statusNew, count: statusCounts.new },
                  { id: 'contacted', label: copy.inbox.statusContacted, count: statusCounts.contacted },
                  { id: 'done', label: copy.inbox.statusDone, count: statusCounts.done },
                ] as const
              ).map((opt) => {
                const active = inboxStatusFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setInboxStatusFilter(opt.id)}
                    className={`inline-flex items-center gap-2 px-3.5 min-h-[38px] rounded-lg text-xs font-label-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-secondary text-on-secondary font-bold'
                        : 'bg-surface-container-lowest border border-outline-variant/40 text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[11px] tabular-nums ${
                        active
                          ? 'bg-white/20 text-on-secondary'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {opt.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {inboxMode === 'contacts' ? (
              filteredContacts.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl p-8 text-center text-body-sm text-on-surface-variant border border-outline-variant/30 space-y-3">
                  <p>
                    {contacts.length > 0 && hasActiveFilter
                      ? copy.inbox.emptyFiltered
                      : copy.inbox.emptyContacts}
                  </p>
                  {contacts.length > 0 && hasActiveFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setInboxStatusFilter('all');
                        setInboxSearch('');
                      }}
                      className="px-4 min-h-[38px] rounded-lg border border-outline-variant/50 hover:bg-surface-container text-xs font-label-lg text-primary cursor-pointer"
                    >
                      {copy.inbox.resetFilters}
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Desktop Structured Table View */}
                  <div className="hidden md:block bg-surface-container-lowest rounded-2xl border border-outline-variant/35 custom-shadow overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border-collapse">
                        <thead>
                          <tr className="bg-primary text-on-primary text-xs font-label-lg">
                            <th className="px-3.5 py-3 text-start border-e border-white/15 whitespace-nowrap">
                              {copy.inbox.cols.id}
                            </th>
                            <th className="px-4 py-3 text-start border-e border-white/15 whitespace-nowrap">
                              {copy.inbox.cols.name}
                            </th>
                            <th className="px-4 py-3 text-start border-e border-white/15 whitespace-nowrap">
                              {copy.inbox.cols.email}
                            </th>
                            <th className="px-4 py-3 text-start border-e border-white/15 whitespace-nowrap">
                              {copy.inbox.cols.phone}
                            </th>
                            <th className="px-4 py-3 text-start border-e border-white/15 whitespace-nowrap">
                              {copy.inbox.cols.fieldOrProgram}
                            </th>
                            <th className="px-4 py-3 text-start border-e border-white/15 whitespace-nowrap">
                              {copy.inbox.cols.location}
                            </th>
                            <th className="px-4 py-3 text-start border-e border-white/15 min-w-[200px]">
                              {copy.inbox.cols.details}
                            </th>
                            <th className="px-4 py-3 text-start border-e border-white/15 whitespace-nowrap">
                              {copy.inbox.cols.date}
                            </th>
                            <th className="px-3.5 py-3 text-start border-e border-white/15 whitespace-nowrap">
                              {copy.inbox.cols.status}
                            </th>
                            <th className="px-3.5 py-3 text-center whitespace-nowrap">
                              {copy.inbox.cols.actions}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant/25">
                          {filteredContacts.map((item) => {
                            const parsed = parseContactMessageParts(item.message);
                            return (
                              <tr
                                key={item.id}
                                className="hover:bg-surface-container-low/70 transition-colors align-top"
                              >
                                <td className="px-3.5 py-3.5 border-e border-outline-variant/20 font-mono text-xs text-on-surface-variant whitespace-nowrap">
                                  #{item.id}
                                </td>
                                <td className="px-4 py-3.5 border-e border-outline-variant/20 font-headline-sm font-bold text-primary whitespace-nowrap">
                                  {item.name}
                                </td>
                                <td
                                  className="px-4 py-3.5 border-e border-outline-variant/20 text-xs text-on-surface whitespace-nowrap"
                                  dir="ltr"
                                >
                                  {item.email}
                                </td>
                                <td
                                  className="px-4 py-3.5 border-e border-outline-variant/20 text-xs text-on-surface whitespace-nowrap tabular-nums"
                                  dir="ltr"
                                >
                                  {item.phone || '—'}
                                </td>
                                <td className="px-4 py-3.5 border-e border-outline-variant/20 text-xs text-primary font-label-md">
                                  {parsed.field ? (
                                    <span className="inline-block px-2.5 py-1 rounded-md bg-secondary-fixed/50 text-on-secondary-fixed">
                                      {parsed.field}
                                    </span>
                                  ) : (
                                    '—'
                                  )}
                                </td>
                                <td className="px-4 py-3.5 border-e border-outline-variant/20 text-xs text-on-surface-variant">
                                  {parsed.location || '—'}
                                </td>
                                <td className="px-4 py-3.5 border-e border-outline-variant/20 text-xs text-on-surface whitespace-pre-line max-w-xs leading-relaxed">
                                  {parsed.body || '—'}
                                </td>
                                <td className="px-4 py-3.5 border-e border-outline-variant/20 text-xs text-on-surface-variant whitespace-nowrap">
                                  {item.created_at || '—'}
                                </td>
                                <td className="px-3.5 py-3.5 border-e border-outline-variant/20 whitespace-nowrap">
                                  <select
                                    value={item.status}
                                    onChange={(e) =>
                                      handleChangeInquiryStatus(
                                        'contact',
                                        item.id,
                                        e.target.value as InquiryStatus
                                      )
                                    }
                                    className="min-h-[36px] px-2.5 rounded-lg border border-outline-variant/50 bg-surface-container-low text-xs font-label-md"
                                  >
                                    <option value="new">{copy.inbox.statusNew}</option>
                                    <option value="contacted">{copy.inbox.statusContacted}</option>
                                    <option value="done">{copy.inbox.statusDone}</option>
                                  </select>
                                </td>
                                <td className="px-3.5 py-3.5 text-center whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => requestDeleteInquiry('contact', item.id, item.name)}
                                    className="px-3 min-h-[36px] rounded-lg bg-error-container text-on-error-container text-xs font-label-md cursor-pointer hover:opacity-90"
                                  >
                                    {copy.inbox.delete}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Mobile Labeled Cells View */}
                  <div className="md:hidden space-y-4">
                    {filteredContacts.map((item) => {
                      const parsed = parseContactMessageParts(item.message);
                      return (
                        <div
                          key={item.id}
                          className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/35 custom-shadow space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/20">
                            <span className="font-mono text-xs text-on-surface-variant">
                              #{item.id}
                            </span>
                            <div className="flex items-center gap-2">
                              <select
                                value={item.status}
                                onChange={(e) =>
                                  handleChangeInquiryStatus(
                                    'contact',
                                    item.id,
                                    e.target.value as InquiryStatus
                                  )
                                }
                                className="min-h-[36px] px-2.5 rounded-lg border border-outline-variant/50 bg-surface-container-low text-xs font-label-md"
                              >
                                <option value="new">{copy.inbox.statusNew}</option>
                                <option value="contacted">{copy.inbox.statusContacted}</option>
                                <option value="done">{copy.inbox.statusDone}</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => requestDeleteInquiry('contact', item.id, item.name)}
                                className="px-3 min-h-[36px] rounded-lg bg-error-container text-on-error-container text-xs font-label-md cursor-pointer"
                              >
                                {copy.inbox.delete}
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                              <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                                {copy.inbox.cols.name}
                              </div>
                              <div className="text-sm font-bold text-primary">{item.name}</div>
                            </div>
                            <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                              <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                                {copy.inbox.cols.phone}
                              </div>
                              <div className="text-sm text-on-surface tabular-nums" dir="ltr">
                                {item.phone || '—'}
                              </div>
                            </div>
                            <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                              <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                                {copy.inbox.cols.email}
                              </div>
                              <div className="text-xs text-on-surface break-all" dir="ltr">
                                {item.email}
                              </div>
                            </div>
                            <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                              <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                                {copy.inbox.cols.fieldOrProgram}
                              </div>
                              <div className="text-xs font-bold text-secondary">
                                {parsed.field || '—'}
                              </div>
                            </div>
                            <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                              <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                                {copy.inbox.cols.location}
                              </div>
                              <div className="text-xs text-on-surface">
                                {parsed.location || '—'}
                              </div>
                            </div>
                            <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                              <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                                {copy.inbox.cols.date}
                              </div>
                              <div className="text-xs text-on-surface">
                                {item.created_at || '—'}
                              </div>
                            </div>
                            {parsed.body && (
                              <div className="sm:col-span-2 bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                                <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                                  {copy.inbox.cols.details}
                                </div>
                                <div className="text-xs text-on-surface whitespace-pre-line">
                                  {parsed.body}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )
            ) : filteredRegistrations.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-2xl p-8 text-center text-body-sm text-on-surface-variant border border-outline-variant/30 space-y-3">
                <p>
                  {registrations.length > 0 && hasActiveFilter
                    ? copy.inbox.emptyFiltered
                    : copy.inbox.emptyRegistrations}
                </p>
                {registrations.length > 0 && hasActiveFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setInboxStatusFilter('all');
                      setInboxSearch('');
                    }}
                    className="px-4 min-h-[38px] rounded-lg border border-outline-variant/50 hover:bg-surface-container text-xs font-label-lg text-primary cursor-pointer"
                  >
                    {copy.inbox.resetFilters}
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Desktop Structured Table View */}
                <div className="hidden md:block bg-surface-container-lowest rounded-2xl border border-outline-variant/35 custom-shadow overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="bg-primary text-on-primary text-xs font-label-lg">
                          <th className="px-3.5 py-3 text-start border-e border-white/15 whitespace-nowrap">
                            {copy.inbox.cols.id}
                          </th>
                          <th className="px-4 py-3 text-start border-e border-white/15 whitespace-nowrap">
                            {copy.inbox.cols.name}
                          </th>
                          <th className="px-4 py-3 text-start border-e border-white/15 whitespace-nowrap">
                            {copy.inbox.cols.email}
                          </th>
                          <th className="px-4 py-3 text-start border-e border-white/15 whitespace-nowrap">
                            {copy.inbox.cols.phone}
                          </th>
                          <th className="px-4 py-3 text-start border-e border-white/15 whitespace-nowrap">
                            {copy.inbox.programLabel}
                          </th>
                          <th className="px-4 py-3 text-start border-e border-white/15 min-w-[200px]">
                            {copy.inbox.notesLabel}
                          </th>
                          <th className="px-4 py-3 text-start border-e border-white/15 whitespace-nowrap">
                            {copy.inbox.cols.date}
                          </th>
                          <th className="px-3.5 py-3 text-start border-e border-white/15 whitespace-nowrap">
                            {copy.inbox.cols.status}
                          </th>
                          <th className="px-3.5 py-3 text-center whitespace-nowrap">
                            {copy.inbox.cols.actions}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/25">
                        {filteredRegistrations.map((item) => (
                          <tr
                            key={item.id}
                            className="hover:bg-surface-container-low/70 transition-colors align-top"
                          >
                            <td className="px-3.5 py-3.5 border-e border-outline-variant/20 font-mono text-xs text-on-surface-variant whitespace-nowrap">
                              #{item.id}
                            </td>
                            <td className="px-4 py-3.5 border-e border-outline-variant/20 font-headline-sm font-bold text-primary whitespace-nowrap">
                              {item.name}
                            </td>
                            <td
                              className="px-4 py-3.5 border-e border-outline-variant/20 text-xs text-on-surface whitespace-nowrap"
                              dir="ltr"
                            >
                              {item.email}
                            </td>
                            <td
                              className="px-4 py-3.5 border-e border-outline-variant/20 text-xs text-on-surface whitespace-nowrap tabular-nums"
                              dir="ltr"
                            >
                              {item.phone || '—'}
                            </td>
                            <td className="px-4 py-3.5 border-e border-outline-variant/20 text-xs">
                              <span className="inline-block px-2.5 py-1 rounded-md bg-primary-fixed text-on-primary-fixed font-label-md">
                                {item.program_title || `#${item.program_id}`}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 border-e border-outline-variant/20 text-xs text-on-surface whitespace-pre-line max-w-xs leading-relaxed">
                              {item.notes || '—'}
                            </td>
                            <td className="px-4 py-3.5 border-e border-outline-variant/20 text-xs text-on-surface-variant whitespace-nowrap">
                              {item.created_at || '—'}
                            </td>
                            <td className="px-3.5 py-3.5 border-e border-outline-variant/20 whitespace-nowrap">
                              <select
                                value={item.status}
                                onChange={(e) =>
                                  handleChangeInquiryStatus(
                                    'registration',
                                    item.id,
                                    e.target.value as InquiryStatus
                                  )
                                }
                                className="min-h-[36px] px-2.5 rounded-lg border border-outline-variant/50 bg-surface-container-low text-xs font-label-md"
                              >
                                <option value="new">{copy.inbox.statusNew}</option>
                                <option value="contacted">{copy.inbox.statusContacted}</option>
                                <option value="done">{copy.inbox.statusDone}</option>
                              </select>
                            </td>
                            <td className="px-3.5 py-3.5 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() =>
                                  requestDeleteInquiry('registration', item.id, item.name)
                                }
                                className="px-3 min-h-[36px] rounded-lg bg-error-container text-on-error-container text-xs font-label-md cursor-pointer hover:opacity-90"
                              >
                                {copy.inbox.delete}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile Labeled Cells View */}
                <div className="md:hidden space-y-4">
                  {filteredRegistrations.map((item) => (
                    <div
                      key={item.id}
                      className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/35 custom-shadow space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/20">
                        <span className="font-mono text-xs text-on-surface-variant">
                          #{item.id}
                        </span>
                        <div className="flex items-center gap-2">
                          <select
                            value={item.status}
                            onChange={(e) =>
                              handleChangeInquiryStatus(
                                'registration',
                                item.id,
                                e.target.value as InquiryStatus
                              )
                            }
                            className="min-h-[36px] px-2.5 rounded-lg border border-outline-variant/50 bg-surface-container-low text-xs font-label-md"
                          >
                            <option value="new">{copy.inbox.statusNew}</option>
                            <option value="contacted">{copy.inbox.statusContacted}</option>
                            <option value="done">{copy.inbox.statusDone}</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => requestDeleteInquiry('registration', item.id, item.name)}
                            className="px-3 min-h-[36px] rounded-lg bg-error-container text-on-error-container text-xs font-label-md cursor-pointer"
                          >
                            {copy.inbox.delete}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                          <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                            {copy.inbox.cols.name}
                          </div>
                          <div className="text-sm font-bold text-primary">{item.name}</div>
                        </div>
                        <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                          <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                            {copy.inbox.cols.phone}
                          </div>
                          <div className="text-sm text-on-surface tabular-nums" dir="ltr">
                            {item.phone || '—'}
                          </div>
                        </div>
                        <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                          <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                            {copy.inbox.cols.email}
                          </div>
                          <div className="text-xs text-on-surface break-all" dir="ltr">
                            {item.email}
                          </div>
                        </div>
                        <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                          <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                            {copy.inbox.programLabel}
                          </div>
                          <div className="text-xs font-bold text-secondary">
                            {item.program_title || `#${item.program_id}`}
                          </div>
                        </div>
                        <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                          <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                            {copy.inbox.cols.date}
                          </div>
                          <div className="text-xs text-on-surface">{item.created_at || '—'}</div>
                        </div>
                        {item.notes && (
                          <div className="sm:col-span-2 bg-surface-container-low rounded-xl p-3 border border-outline-variant/25">
                            <div className="text-[11px] font-label-md text-on-surface-variant mb-0.5">
                              {copy.inbox.notesLabel}
                            </div>
                            <div className="text-xs text-on-surface whitespace-pre-line">
                              {item.notes}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* PROGRAMS TAB */}
        {activeTab === 'programs' && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveProgram}
              className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/30 custom-shadow space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-headline-sm font-headline-sm text-primary">
                  {editingProgramId ? copy.programs.editTitle : copy.programs.addTitle}
                </h2>
                {editingProgramId && (
                  <button
                    type="button"
                    onClick={resetProgramForm}
                    className="text-xs font-label-md text-secondary underline cursor-pointer"
                  >
                    {copy.programs.cancelEdit}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.fieldLabel} *
                  </label>
                  <select
                    required
                    value={progForm.field_id}
                    onChange={(e) => setProgForm({ ...progForm, field_id: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  >
                    {fields.map((f) => (
                      <option key={f.id} value={String(f.id)}>
                        {lang === 'ar' ? f.title_ar : f.title_en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.mode}
                  </label>
                  <select
                    value={progForm.mode}
                    onChange={(e) =>
                      setProgForm({
                        ...progForm,
                        mode: e.target.value as 'in_person' | 'online' | 'hybrid',
                      })
                    }
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  >
                    <option value="in_person">{copy.programs.modeInPerson}</option>
                    <option value="online">{copy.programs.modeOnline}</option>
                    <option value="hybrid">{copy.programs.modeHybrid}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.startDate}
                  </label>
                  <input
                    type="date"
                    value={progForm.start_date}
                    onChange={(e) => setProgForm({ ...progForm, start_date: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.titleAr} *
                  </label>
                  <input
                    type="text"
                    required
                    value={progForm.title_ar}
                    onChange={(e) => setProgForm({ ...progForm, title_ar: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.titleEn} *
                  </label>
                  <input
                    type="text"
                    required
                    value={progForm.title_en}
                    onChange={(e) => setProgForm({ ...progForm, title_en: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.price}
                  </label>
                  <input
                    type="text"
                    placeholder="0.00"
                    value={progForm.price}
                    onChange={(e) => setProgForm({ ...progForm, price: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.trainerAr}
                  </label>
                  <input
                    type="text"
                    value={progForm.trainer_ar}
                    onChange={(e) => setProgForm({ ...progForm, trainer_ar: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.trainerEn}
                  </label>
                  <input
                    type="text"
                    value={progForm.trainer_en}
                    onChange={(e) => setProgForm({ ...progForm, trainer_en: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.durationAr}
                  </label>
                  <input
                    type="text"
                    value={progForm.duration_ar}
                    onChange={(e) => setProgForm({ ...progForm, duration_ar: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.durationEn}
                  </label>
                  <input
                    type="text"
                    value={progForm.duration_en}
                    onChange={(e) => setProgForm({ ...progForm, duration_en: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.locationAr}
                  </label>
                  <input
                    type="text"
                    value={progForm.location_ar}
                    onChange={(e) => setProgForm({ ...progForm, location_ar: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.locationEn}
                  </label>
                  <input
                    type="text"
                    value={progForm.location_en}
                    onChange={(e) => setProgForm({ ...progForm, location_en: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.descAr} *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={progForm.description_ar}
                    onChange={(e) => setProgForm({ ...progForm, description_ar: e.target.value })}
                    className="w-full p-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>

                <div className="md:col-span-2 lg:col-span-1">
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.programs.descEn} *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={progForm.description_en}
                    onChange={(e) => setProgForm({ ...progForm, description_en: e.target.value })}
                    className="w-full p-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>

                {/* Program Image Upload & Preview */}
                <div className="md:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-label-lg mb-1.5">
                    {copy.programs.imageLabel}
                  </label>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-surface-container-low border border-dashed border-outline-variant/60">
                    {(programImageDataUrl || (programExistingImageUrl && !programClearImage)) && (
                      <div className="w-36 h-24 rounded-lg overflow-hidden border border-outline-variant/40 bg-surface-container flex items-center justify-center p-1 shrink-0">
                        <img
                          src={programImageDataUrl || programExistingImageUrl}
                          alt={progForm.title_ar || progForm.title_en || 'Program preview'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}

                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <label className="inline-flex items-center gap-2 px-4 min-h-[40px] rounded-lg bg-surface-container-lowest border border-outline-variant/50 hover:border-secondary text-xs font-label-lg text-primary cursor-pointer transition-colors">
                          <span className="material-symbols-outlined text-[18px] text-secondary">
                            upload
                          </span>
                          <span>
                            {programImageDataUrl || (programExistingImageUrl && !programClearImage)
                              ? copy.programs.changeImage
                              : copy.programs.chooseImage}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            onChange={handleProgramImageChange}
                            className="sr-only"
                          />
                        </label>

                        {(programImageDataUrl ||
                          (programExistingImageUrl && !programClearImage)) && (
                          <button
                            type="button"
                            onClick={() => {
                              setProgramImageDataUrl(null);
                              setProgramImageFilename('');
                              if (programExistingImageUrl) {
                                setProgramClearImage(true);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-lg bg-error-container text-on-error-container text-xs font-label-md cursor-pointer hover:opacity-90"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                            <span>{copy.programs.removeImage}</span>
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-on-surface-variant">
                        {programImageFilename ? programImageFilename : copy.programs.imageHint}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex flex-wrap items-center gap-5">
                  <label className="inline-flex items-center gap-2 text-sm font-label-md cursor-pointer">
                    <input
                      type="checkbox"
                      checked={progForm.registration_open}
                      onChange={(e) =>
                        setProgForm({ ...progForm, registration_open: e.target.checked })
                      }
                      className="w-4 h-4 accent-secondary"
                    />
                    <span>{copy.programs.openReg}</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-sm font-label-md cursor-pointer">
                    <input
                      type="checkbox"
                      checked={progForm.is_published}
                      onChange={(e) =>
                        setProgForm({ ...progForm, is_published: e.target.checked })
                      }
                      className="w-4 h-4 accent-secondary"
                    />
                    <span>{copy.programs.published}</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 min-h-[44px] rounded-xl bg-primary-container hover:bg-primary text-on-primary text-sm font-label-lg cursor-pointer disabled:opacity-60"
                >
                  {copy.programs.saveBtn}
                </button>
              </div>
            </form>

            <div className="space-y-3">
              <h3 className="text-headline-sm font-headline-sm text-primary">
                {copy.programs.listTitle} ({programs.length})
              </h3>
              {programs.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl p-8 text-center text-body-sm text-on-surface-variant border border-outline-variant/30">
                  {copy.programs.emptyList}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {programs.map((prog) => (
                    <div
                      key={prog.id}
                      className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30 custom-shadow flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2.5">
                        {prog.image_url && (
                          <div className="h-44 w-full rounded-xl overflow-hidden bg-surface-container border border-outline-variant/25 flex items-center justify-center p-1.5">
                            <img
                              src={prog.image_url}
                              alt={lang === 'ar' ? prog.title_ar : prog.title_en}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-contain"
                            />
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-headline-sm font-bold text-primary">
                            {lang === 'ar' ? prog.title_ar : prog.title_en}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed text-[11px] font-label-md shrink-0">
                            {prog.is_published ? copy.programs.published : 'Draft'}
                          </span>
                        </div>
                        <p className="text-xs text-on-surface-variant line-clamp-2">
                          {lang === 'ar' ? prog.description_ar : prog.description_en}
                        </p>
                        <div className="text-xs text-on-surface-variant flex flex-wrap gap-3 pt-1">
                          <span>{fieldTitleById.get(prog.field_id) || `#${prog.field_id}`}</span>
                          <span>{prog.mode}</span>
                          {prog.start_date && <span>{prog.start_date}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-outline-variant/20">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProgramId(prog.id);
                            setProgramImageDataUrl(null);
                            setProgramImageFilename('');
                            setProgramExistingImageUrl(prog.image_url || '');
                            setProgramClearImage(false);
                            setProgForm({
                              field_id: prog.field_id,
                              title_ar: prog.title_ar,
                              title_en: prog.title_en,
                              description_ar: prog.description_ar,
                              description_en: prog.description_en,
                              trainer_ar: prog.trainer_ar,
                              trainer_en: prog.trainer_en,
                              start_date: prog.start_date,
                              duration_ar: prog.duration_ar,
                              duration_en: prog.duration_en,
                              mode: prog.mode,
                              location_ar: prog.location_ar,
                              location_en: prog.location_en,
                              price: prog.price,
                              registration_open: prog.registration_open,
                              is_published: prog.is_published,
                            });
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="px-3 min-h-[36px] rounded-lg border border-outline-variant/50 hover:bg-surface-container text-xs font-label-md cursor-pointer"
                        >
                          {copy.programs.edit}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestDeleteProgram(
                              prog.id,
                              lang === 'ar' ? prog.title_ar : prog.title_en
                            )
                          }
                          className="px-3 min-h-[36px] rounded-lg bg-error-container text-on-error-container text-xs font-label-md cursor-pointer"
                        >
                          {copy.programs.delete}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* FIELDS TAB */}
        {activeTab === 'fields' && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveField}
              className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/30 custom-shadow space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-headline-sm font-headline-sm text-primary">
                  {editingFieldId
                    ? `${copy.fields.editModeNote} ${fieldForm.slug}`
                    : copy.fields.addOrEditTitle}
                </h2>
                {editingFieldId && (
                  <button
                    type="button"
                    onClick={resetFieldForm}
                    className="text-xs font-label-md text-secondary underline cursor-pointer"
                  >
                    {copy.fields.cancelEdit}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.fields.slugLabel} *
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={fieldForm.slug}
                    onChange={(e) => setFieldForm({ ...fieldForm, slug: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.fields.orderLabel}
                  </label>
                  <input
                    type="number"
                    value={fieldForm.order}
                    onChange={(e) => setFieldForm({ ...fieldForm, order: Number(e.target.value) })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.fields.titleAr} *
                  </label>
                  <input
                    type="text"
                    required
                    value={fieldForm.title_ar}
                    onChange={(e) => setFieldForm({ ...fieldForm, title_ar: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.fields.titleEn} *
                  </label>
                  <input
                    type="text"
                    required
                    value={fieldForm.title_en}
                    onChange={(e) => setFieldForm({ ...fieldForm, title_en: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.fields.summaryAr} *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={fieldForm.summary_ar}
                    onChange={(e) => setFieldForm({ ...fieldForm, summary_ar: e.target.value })}
                    className="w-full p-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-label-lg mb-1">
                    {copy.fields.summaryEn} *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={fieldForm.summary_en}
                    onChange={(e) => setFieldForm({ ...fieldForm, summary_en: e.target.value })}
                    className="w-full p-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <label className="inline-flex items-center gap-2 text-sm font-label-md cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fieldForm.is_published}
                    onChange={(e) =>
                      setFieldForm({ ...fieldForm, is_published: e.target.checked })
                    }
                    className="w-4 h-4 accent-secondary"
                  />
                  <span>{copy.fields.published}</span>
                </label>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 min-h-[44px] rounded-xl bg-primary-container hover:bg-primary text-on-primary text-sm font-label-lg cursor-pointer disabled:opacity-60"
                >
                  {copy.fields.saveBtn}
                </button>
              </div>
            </form>

            <div className="space-y-3">
              <h3 className="text-headline-sm font-headline-sm text-primary">
                {copy.fields.listTitle} ({fields.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fields.map((f) => (
                  <div
                    key={f.id}
                    className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30 custom-shadow flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-headline-sm font-bold text-primary">
                          {lang === 'ar' ? f.title_ar : f.title_en}
                        </span>
                        <span className="text-[11px] font-mono text-on-surface-variant">
                          {f.slug}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant">
                        {lang === 'ar' ? f.summary_ar : f.summary_en}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-outline-variant/20">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingFieldId(f.id);
                          setFieldForm({
                            slug: f.slug,
                            title_ar: f.title_ar,
                            title_en: f.title_en,
                            summary_ar: f.summary_ar,
                            summary_en: f.summary_en,
                            order: f.order,
                            is_published: f.is_published,
                          });
                        }}
                        className="px-3 min-h-[36px] rounded-lg border border-outline-variant/50 hover:bg-surface-container text-xs font-label-md cursor-pointer"
                      >
                        {copy.fields.edit}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SITE CONTENT & SETTINGS TAB */}
        {activeTab === 'content' && (
          <div className="space-y-6">
            {siteSettings && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/30 custom-shadow space-y-5"
              >
                <h2 className="text-headline-sm font-headline-sm text-primary">
                  {copy.content.settingsTitle}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(
                    [
                      ['whatsapp', copy.content.whatsapp],
                      ['email', copy.content.email],
                      ['address_ar', copy.content.addressAr],
                      ['address_en', copy.content.addressEn],
                      ['footer_text_ar', copy.content.footerAr],
                      ['footer_text_en', copy.content.footerEn],
                      ['linkedin', copy.content.linkedin],
                      ['instagram', copy.content.instagram],
                      ['facebook', copy.content.facebook],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key}>
                      <label className="block text-xs font-label-lg mb-1">{label}</label>
                      <input
                        type="text"
                        value={siteSettings[key] || ''}
                        onChange={(e) =>
                          setSiteSettings({ ...siteSettings, [key]: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 min-h-[44px] rounded-xl bg-primary-container hover:bg-primary text-on-primary text-sm font-label-lg cursor-pointer disabled:opacity-60"
                  >
                    {copy.content.saveSettings}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              <h2 className="text-headline-sm font-headline-sm text-primary">
                {copy.content.sectionsTitle}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {sections.map((sec) => (
                  <div
                    key={sec.id}
                    className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30 custom-shadow space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-headline-sm font-bold text-primary">
                        {copy.content.sectionLabels[sec.key] || sec.key}
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs font-label-md cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sec.is_published}
                          onChange={(e) =>
                            setSections((prev) =>
                              prev.map((item) =>
                                item.id === sec.id
                                  ? { ...item, is_published: e.target.checked }
                                  : item
                              )
                            )
                          }
                          className="w-4 h-4 accent-secondary"
                        />
                        <span>{copy.content.published}</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-label-md mb-1">
                          {copy.content.titleAr}
                        </label>
                        <input
                          type="text"
                          value={sec.title_ar}
                          onChange={(e) =>
                            setSections((prev) =>
                              prev.map((item) =>
                                item.id === sec.id ? { ...item, title_ar: e.target.value } : item
                              )
                            )
                          }
                          className="w-full min-h-[40px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-label-md mb-1">
                          {copy.content.titleEn}
                        </label>
                        <input
                          type="text"
                          value={sec.title_en}
                          onChange={(e) =>
                            setSections((prev) =>
                              prev.map((item) =>
                                item.id === sec.id ? { ...item, title_en: e.target.value } : item
                              )
                            )
                          }
                          className="w-full min-h-[40px] px-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-label-md mb-1">
                        {copy.content.bodyAr}
                      </label>
                      <textarea
                        rows={3}
                        value={sec.body_ar}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((item) =>
                              item.id === sec.id ? { ...item, body_ar: e.target.value } : item
                            )
                          )
                        }
                        className="w-full p-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-label-md mb-1">
                        {copy.content.bodyEn}
                      </label>
                      <textarea
                        rows={3}
                        value={sec.body_en}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((item) =>
                              item.id === sec.id ? { ...item, body_en: e.target.value } : item
                            )
                          )
                        }
                        className="w-full p-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-sm"
                      />
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSaveSection(sec)}
                        className="px-4 min-h-[40px] rounded-xl bg-primary-container hover:bg-primary text-on-primary text-xs font-label-lg cursor-pointer disabled:opacity-60"
                      >
                        {copy.content.saveSection}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-delete-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
          onClick={() => {
            if (!deletingItem) setPendingDelete(null);
          }}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/40 custom-shadow space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-2">
              <h3
                id="admin-delete-confirm-title"
                className="text-headline-sm font-headline-sm font-bold text-primary"
              >
                {pendingDelete.type === 'program'
                  ? copy.programs.confirmDeleteTitle
                  : copy.inbox.confirmDeleteTitle}
              </h3>
              <p className="text-body-sm text-on-surface-variant leading-relaxed">
                {pendingDelete.type === 'program'
                  ? copy.programs.confirmDelete
                  : copy.inbox.confirmDelete}
              </p>
              {pendingDelete.label && (
                <div className="px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 text-xs font-bold text-on-surface break-words">
                  #{pendingDelete.id} — {pendingDelete.label}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deletingItem}
                onClick={() => setPendingDelete(null)}
                className="px-4 min-h-[42px] rounded-xl border border-outline-variant/50 hover:bg-surface-container text-xs font-label-lg cursor-pointer disabled:opacity-60"
              >
                {pendingDelete.type === 'program'
                  ? copy.programs.cancelDeleteBtn
                  : copy.inbox.cancelDeleteBtn}
              </button>
              <button
                type="button"
                disabled={deletingItem}
                onClick={handleConfirmDelete}
                className="px-4 min-h-[42px] rounded-xl bg-error text-on-error hover:opacity-95 text-xs font-label-lg cursor-pointer disabled:opacity-60"
              >
                {deletingItem
                  ? pendingDelete.type === 'program'
                    ? copy.programs.deletingBtn
                    : copy.inbox.deletingBtn
                  : pendingDelete.type === 'program'
                    ? copy.programs.confirmDeleteBtn
                    : copy.inbox.confirmDeleteBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
