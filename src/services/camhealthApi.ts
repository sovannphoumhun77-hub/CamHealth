import Constants from 'expo-constants';
import { Platform } from 'react-native';

export function getApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && envUrl.trim()) {
    return envUrl.replace(/\/$/, '');
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('api');
    if (param && param.trim()) {
      const clean = param.trim().replace(/\/+$/, '');
      const api = clean.endsWith('/api') ? clean : `${clean}/api`;
      window.localStorage?.setItem('camhealth_api_url', api);
      return api;
    }
    const saved = window.localStorage?.getItem('camhealth_api_url');
    if (saved) return saved;
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return `http://${host}:8080/api`;
    }
    return 'https://camhealth-api-fopg.onrender.com/api';
  }
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any).manifest?.debuggerHost;
  if (typeof hostUri === 'string' && hostUri.includes(':')) {
    const lanIp = hostUri.split(':')[0];
    if (lanIp && lanIp !== '127.0.0.1' && lanIp !== 'localhost') {
      return `http://${lanIp}:8080/api`;
    }
  }
  return 'https://camhealth-api-fopg.onrender.com/api';
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(`${getApiBaseUrl()}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export interface ApiAppointment {
  id: number;
  memberId: string;
  memberName: string;
  person: string;
  hospitalId: string;
  hospital: string;
  doctor: string;
  specialty: string;
  room: string;
  dateLabel: string;
  time: string;
  status: string;
  nssfFree: boolean;
  feeText: string;
  note?: string;
  queueNumber: string;
  checkedIn: boolean;
}

export interface ApiHospital {
  id: string;
  code: string;
  name: string;
  badge: string;
  category: string;
  hasEr: boolean;
  nssfFree: boolean;
  distance: string;
  waitTime: string;
  doctor: string;
  specialty: string;
  room: string;
  finalFee: string;
  availableBeds: number;
  referralStatus?: string;
}

export interface ApiClinicMessage {
  id: number;
  appointmentId: number;
  sender: string;
  text: string;
  timeLabel?: string;
}

export interface ApiMemberProfile {
  id: string;
  label: string;
  name: string;
  khmer: string;
  age: string;
  gender: string;
  dob: string;
  healthId: string;
  nationalId: string;
  nssfNumber: string;
  phone: string;
  address: string;
  blood: string;
  coverage: string;
  emergency: string;
  authBadge: string;
  isChild?: boolean;
  alerts: { title: string; detail: string; level: string }[];
  records: { id?: number; date: string; title: string; doctor: string; hospital: string; note: string }[];
  vaccines: { name: string; dose: string; date: string; place: string; done: boolean }[];
  labs: { id?: number; name: string; date: string; result: string; status: string; hospital: string }[];
  meds: { id?: number; name: string; dose: string; schedule: string; refills: number; active: boolean; refillRequested?: boolean }[];
  bills: { id: string; desc: string; hospital: string; date: string; amount: string; paid: boolean }[];
  docs: { title: string; date: string; issuer: string }[];
}

export interface ApiAuditLog {
  id: number;
  memberId: string;
  hospitalName: string;
  hospitalTitle: string;
  detail: string;
  timestampLabel: string;
}

export interface ApiHealthFeedItem {
  id: string;
  tag: string;
  title: string;
  summary: string;
  accent: string;
}

export const fetchAppointments = () => apiFetch<ApiAppointment[]>('/appointments');

export const createAppointment = (body: {
  person: string;
  memberId?: string;
  hospitalId?: string;
  hospital: string;
  dateLabel: string;
  time: string;
  note?: string;
}) =>
  apiFetch<ApiAppointment>('/appointments', {
    method: 'POST',
    body: JSON.stringify(body),
  });

export const toggleAppointmentCheckIn = (id: number, checkedIn?: boolean) =>
  apiFetch<ApiAppointment>(`/appointments/${id}/check-in`, {
    method: 'PATCH',
    body: JSON.stringify(checkedIn === undefined ? {} : { checkedIn }),
  });

export const updateAppointmentStatus = (
  id: number,
  body: { status?: string; dateLabel?: string; time?: string; note?: string }
) =>
  apiFetch<ApiAppointment>(`/appointments/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

export const fetchAppointmentMessages = (id: number) =>
  apiFetch<ApiClinicMessage[]>(`/appointments/${id}/messages`);

export const sendAppointmentMessage = (id: number, text: string) =>
  apiFetch<ApiClinicMessage[]>(`/appointments/${id}/messages`, {
    method: 'POST',
    body: JSON.stringify({ sender: 'me', text }),
  });

export const fetchHospitals = () => apiFetch<ApiHospital[]>('/hospitals');

export const fetchMembers = () => apiFetch<Record<string, ApiMemberProfile>>('/members');

export const fetchMemberById = (id: string) => apiFetch<ApiMemberProfile>(`/members/${id}`);

export const requestCareCircleAccess = (body: { nationalId: string; relationship?: string }) =>
  apiFetch<{ ok: boolean; message?: string }>('/care-circle/request-access', {
    method: 'POST',
    body: JSON.stringify(body),
  });

export const requestPrescriptionRefill = (id: string | number) =>
  apiFetch<{ ok: boolean; status?: string }>(`/prescriptions/${id}/refill`, {
    method: 'POST',
  });

export const payMedicalBill = (id: string | number) =>
  apiFetch<{
    id?: string;
    paid?: boolean;
    khqrRef?: string;
    amount?: string;
    hospital?: string;
    description?: string;
    date?: string;
  }>(`/bills/${id}/pay-khqr`, {
    method: 'POST',
  });

export const fetchAuditLogs = () => apiFetch<ApiAuditLog[]>('/audit-logs');

export const fetchHealthFeed = () => apiFetch<ApiHealthFeedItem[]>('/health-feed');

export const chatWithCamHealthAi = (message: string, lang: 'en' | 'km') =>
  apiFetch<{ reply: string }>('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ message, lang }),
  });

export const approveHospitalQrConsent = (hospitalName: string, qrCode: string) =>
  apiFetch<ApiMemberProfile>('/portal/patients/lookup', {
    method: 'POST',
    body: JSON.stringify({
      query: 'sokha',
      hospitalName,
      actor: `QR_UNLOCK:${qrCode}`,
    }),
  });
