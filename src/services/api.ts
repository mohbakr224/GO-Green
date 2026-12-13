import { Language } from '../data/content';

export interface SiteSettings {
  whatsapp: string;
  linkedin: string;
  instagram: string;
  facebook: string;
  email: string;
  address: string;
  logo: string | null;
  footer_text: string;
}

export interface SiteSection {
  key: string;
  title: string;
  body: string;
  image: string | null;
}

export interface SiteResponse {
  settings: SiteSettings;
  sections: {
    hero?: SiteSection;
    about?: SiteSection;
    vision?: SiteSection;
    mission?: SiteSection;
    [key: string]: SiteSection | undefined;
  };
}

export interface ApiListItem {
  id: number;
  kind: 'objective' | 'value' | 'principle';
  title: string;
  text: string;
  order: number;
}

export interface ApiTrainingField {
  id: number;
  title: string;
  slug: string;
  summary: string;
  image: string | null;
  order: number;
}

export interface ApiProgram {
  id: number;
  field: string;
  title: string;
  description: string;
  trainer: string;
  start_date: string | null;
  duration: string;
  mode: 'online' | 'in_person' | 'hybrid';
  mode_label: string;
  location: string;
  price: string | null;
  image: string | null;
  registration_open: boolean;
}

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  message: string;
}

export interface RegistrationPayload {
  program: number;
  name: string;
  email: string;
  phone: string;
  notes?: string;
}

const API_BASE = '/api';

async function apiRequest<T>(
  path: string,
  lang: Language,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  headers.set('Accept-Language', lang);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }

  if (!response.ok) {
    const errorMessage = extractApiError(parsed) || `Request failed (${response.status})`;
    throw new Error(errorMessage);
  }

  return parsed as T;
}

async function apiListRequest<T>(path: string, lang: Language): Promise<T[]> {
  const payload = await apiRequest<unknown>(path, lang);
  if (Array.isArray(payload)) {
    return payload as T[];
  }

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    for (const key of ['results', 'data', 'items']) {
      if (Array.isArray(record[key])) {
        return record[key] as T[];
      }
    }
  }

  throw new Error(`Expected a list response from ${path}`);
}

function extractApiError(payload: unknown): string | null {
  if (!payload) return null;
  if (typeof payload === 'string') return payload;
  if (typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (typeof record.detail === 'string') return record.detail;
    const parts: string[] = [];
    for (const [key, val] of Object.entries(record)) {
      if (Array.isArray(val)) {
        parts.push(`${key}: ${val.map(String).join(', ')}`);
      } else if (typeof val === 'string') {
        parts.push(`${key}: ${val}`);
      }
    }
    if (parts.length > 0) return parts.join(' | ');
  }
  return null;
}

export function fetchSiteContent(lang: Language): Promise<SiteResponse> {
  return apiRequest<SiteResponse>('/site/', lang);
}

export function fetchObjectives(lang: Language): Promise<ApiListItem[]> {
  return apiListRequest<ApiListItem>('/objectives/', lang);
}

export function fetchValues(lang: Language): Promise<ApiListItem[]> {
  return apiListRequest<ApiListItem>('/values/', lang);
}

export function fetchPrinciples(lang: Language): Promise<ApiListItem[]> {
  return apiListRequest<ApiListItem>('/principles/', lang);
}

export function fetchFields(lang: Language): Promise<ApiTrainingField[]> {
  return apiListRequest<ApiTrainingField>('/fields/', lang);
}

export function fetchFieldDetail(slug: string, lang: Language): Promise<ApiTrainingField> {
  return apiRequest<ApiTrainingField>(`/fields/${encodeURIComponent(slug)}/`, lang);
}

export function fetchPrograms(
  lang: Language,
  filters?: { upcoming?: boolean; field?: string }
): Promise<ApiProgram[]> {
  const params = new URLSearchParams();
  if (filters?.upcoming) params.set('upcoming', 'true');
  if (filters?.field) params.set('field', filters.field);
  const qs = params.toString();
  return apiListRequest<ApiProgram>(`/programs/${qs ? `?${qs}` : ''}`, lang);
}

export function submitContact(payload: ContactPayload, lang: Language): Promise<unknown> {
  return apiRequest('/contact/', lang, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function submitRegistration(payload: RegistrationPayload, lang: Language): Promise<unknown> {
  return apiRequest('/registrations/', lang, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ==========================================================
// ADMIN API CLIENT (Bearer token mapped server-side to Django Admin)
// ==========================================================

export interface AdminOverview {
  backendOnline: boolean;
  backendUrl: string;
  username: string;
  counts: {
    fields: number;
    programs: number;
    openPrograms: number;
    objectives: number;
    values: number;
    principles: number;
    contacts: number;
    newContacts: number;
    registrations: number;
    newRegistrations: number;
  };
}

export type InquiryStatus = 'new' | 'contacted' | 'done';

export interface AdminContactItem {
  id: number;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: InquiryStatus;
  internal_notes: string;
  created_at: string;
}

export interface AdminRegistrationItem {
  id: number;
  program_id: string;
  program_title: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
  status: InquiryStatus;
  internal_notes: string;
  created_at: string;
}

export interface AdminFieldItem {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
  summary_ar: string;
  summary_en: string;
  order: number;
  is_published: boolean;
}

export interface AdminProgramItem {
  id: number;
  field_id: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  trainer_ar: string;
  trainer_en: string;
  start_date: string;
  duration_ar: string;
  duration_en: string;
  mode: 'online' | 'in_person' | 'hybrid';
  location_ar: string;
  location_en: string;
  price: string;
  image_url?: string;
  registration_open: boolean;
  is_published: boolean;
}

export interface AdminProgramSavePayload extends Omit<AdminProgramItem, 'id' | 'image_url'> {
  image_data_url?: string | null;
  image_filename?: string;
  clear_image?: boolean;
}

export interface AdminSiteSettings {
  id: number;
  whatsapp: string;
  email: string;
  address_ar: string;
  address_en: string;
  linkedin: string;
  instagram: string;
  facebook: string;
  footer_text_ar: string;
  footer_text_en: string;
}

export interface AdminSectionItem {
  id: number;
  key: 'hero' | 'about' | 'vision' | 'mission';
  title_ar: string;
  title_en: string;
  body_ar: string;
  body_en: string;
  is_published: boolean;
}

function adminHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
  };
}

export function loginAdmin(
  username: string,
  password: string,
  lang: Language = 'en'
): Promise<{ token: string; username: string }> {
  return apiRequest<{ token: string; username: string }>('/admin/auth/login', lang, {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export function logoutAdmin(token: string): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>('/admin/auth/logout', 'en', {
    method: 'POST',
    headers: adminHeaders(token),
  });
}

export interface AdminBootstrapResponse {
  overview: AdminOverview;
  contacts: AdminContactItem[];
  registrations: AdminRegistrationItem[];
  fields: AdminFieldItem[];
  programs: AdminProgramItem[];
  settings: AdminSiteSettings;
  sections: AdminSectionItem[];
}

export function fetchAdminBootstrap(
  token: string,
  lang: Language
): Promise<AdminBootstrapResponse> {
  return apiRequest<AdminBootstrapResponse>('/admin/bootstrap', lang, {
    headers: adminHeaders(token),
  });
}

export function fetchAdminOverview(token: string, lang: Language): Promise<AdminOverview> {
  return apiRequest<AdminOverview>('/admin/overview', lang, {
    headers: adminHeaders(token),
  });
}

export function fetchAdminInbox(
  token: string,
  lang: Language = 'ar'
): Promise<{
  contacts: AdminContactItem[];
  registrations: AdminRegistrationItem[];
}> {
  return apiRequest('/admin/inbox', lang, {
    headers: adminHeaders(token),
  });
}

export function updateAdminInquiry(
  token: string,
  kind: 'contact' | 'registration',
  id: number,
  updates: { status?: InquiryStatus; internal_notes?: string }
): Promise<{ ok: boolean }> {
  return apiRequest(`/admin/inbox/${kind}/${id}`, 'en', {
    method: 'PATCH',
    headers: adminHeaders(token),
    body: JSON.stringify(updates),
  });
}

export function deleteAdminInquiry(
  token: string,
  kind: 'contact' | 'registration',
  id: number
): Promise<{ ok: boolean }> {
  return apiRequest(`/admin/inbox/${kind}/${id}`, 'en', {
    method: 'DELETE',
    headers: adminHeaders(token),
  });
}

export function fetchAdminFields(token: string): Promise<AdminFieldItem[]> {
  return apiRequest<AdminFieldItem[]>('/admin/fields', 'en', {
    headers: adminHeaders(token),
  });
}

export function createAdminField(
  token: string,
  payload: Omit<AdminFieldItem, 'id'>
): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>('/admin/fields', 'en', {
    method: 'POST',
    headers: adminHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function updateAdminField(
  token: string,
  id: number,
  payload: Omit<AdminFieldItem, 'id'>
): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>(`/admin/fields/${id}`, 'en', {
    method: 'PATCH',
    headers: adminHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function fetchAdminPrograms(token: string): Promise<AdminProgramItem[]> {
  return apiRequest<AdminProgramItem[]>('/admin/programs', 'en', {
    headers: adminHeaders(token),
  });
}

export function createAdminProgram(
  token: string,
  payload: AdminProgramSavePayload
): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>('/admin/programs', 'en', {
    method: 'POST',
    headers: adminHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function updateAdminProgram(
  token: string,
  id: number,
  payload: AdminProgramSavePayload
): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>(`/admin/programs/${id}`, 'en', {
    method: 'PATCH',
    headers: adminHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function deleteAdminProgram(token: string, id: number): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>(`/admin/programs/${id}`, 'en', {
    method: 'DELETE',
    headers: adminHeaders(token),
  });
}

export function fetchAdminSiteContent(token: string): Promise<{
  settings: AdminSiteSettings;
  sections: AdminSectionItem[];
}> {
  return apiRequest('/admin/site-content', 'en', {
    headers: adminHeaders(token),
  });
}

export function saveAdminSiteSettings(
  token: string,
  payload: AdminSiteSettings
): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>('/admin/site-settings', 'en', {
    method: 'PUT',
    headers: adminHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function saveAdminSection(
  token: string,
  id: number,
  payload: Omit<AdminSectionItem, 'id'>
): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>(`/admin/sections/${id}`, 'en', {
    method: 'PUT',
    headers: adminHeaders(token),
    body: JSON.stringify(payload),
  });
}


