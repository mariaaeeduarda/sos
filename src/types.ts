export type ServiceCategory = 'DEAM' | 'CRAM' | 'CREAS' | 'POLICIA' | 'HOSPITAL' | 'DEFENSORIA';

export interface AppUser {
  id: string;
  uid?: string;
  email: string;
  name?: string;
  pin?: string;
  role: 'superadmin' | 'admin' | 'user';
  status: 'active' | 'blocked';
  isGuest?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary?: boolean;
  avatarUrl?: string;
  location?: string;
  batteryLevel?: number;
  lastSeen?: string;
  statusColor?: 'emerald' | 'blue' | 'amber' | 'slate';
  lat?: number;
  lng?: number;
}

export interface PanicAlertLog {
  id: string;
  timestamp: string;
  lat: number;
  lng: number;
  accuracy: number;
  address?: string;
  mapUrl: string;
  contactsNotifiedCount: number;
  status: 'ACTIVE' | 'RESOLVED' | 'TEST';
  isSilent: boolean;
}

export interface SupportCenter {
  id: string;
  name: string;
  category: ServiceCategory;
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  cep?: string;
  phone: string;
  whatsapp?: string;
  hours: string;
  lat: number;
  lng: number;
  isOpen24h?: boolean;
  notes?: string;
  distance?: number;
  isUserCustom?: boolean;
  onlineSource?: string;
  officialUrl?: string;
}

export interface LegalGuideItem {
  id: string;
  title: string;
  badge: string;
  summary: string;
  category: 'DIREITOS' | 'MEDIDA_PROTETIVA' | 'PLANO_SEGURANCA' | 'CICLO_VIOLENCIA';
  details: string[];
  actionTips: string[];
}

export type IncidentCategory =
  | 'AMEACA'
  | 'AGRESSAO_VERBAL'
  | 'AGRESSAO_FISICA'
  | 'DESCUMPRIMENTO_MEDIDA'
  | 'PERSEGUICAO'
  | 'COACAO_PATRIMONIAL'
  | 'OUTRO';

export interface IncidentRecord {
  id: string;
  userId: string;
  title: string;
  category: IncidentCategory;
  description: string;
  incidentDate: string; // YYYY-MM-DD
  incidentTime: string; // HH:mm
  location?: string;
  latitude?: number;
  longitude?: number;
  aggressorInfo?: string;
  witnesses?: string;
  hasEvidence?: boolean;
  evidenceNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export type DisguiseMode = 'NONE' | 'CALCULATOR' | 'RECIPES' | 'WEATHER' | 'NOTES';

export type AppIconType = 'shield' | 'heart' | 'calculator' | 'utensils' | 'sun' | 'file' | 'flower' | 'sparkles' | 'book' | 'lock' | 'smile';

export interface AppCustomization {
  name: string;
  subtitle: string;
  icon: AppIconType;
  unlockPin?: string;
}

export interface CheckInRecord {
  id: string;
  timestamp: string;
  destination: string;
  status: 'COMPLETED' | 'MISSED' | 'EXTENDED' | 'IN_PROGRESS';
  address?: string;
  note?: string;
}

export interface SafetyJourney {
  id: string;
  startTime: string;
  estimatedArrival: string;
  durationMinutes: number;
  destination: string;
  isActive: boolean;
  batteryLevel?: number;
  sharedWithContacts: string[];
}

export interface RealtimeShareSession {
  id: string;
  isActive: boolean;
  startedAt: string;
  durationMinutes?: number;
  destination?: string;
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  address?: string | null;
  batteryLevel?: number;
  sharedContactNames: string[];
  lastPingTime: string;
}

declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}
