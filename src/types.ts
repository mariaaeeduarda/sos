export type ServiceCategory = 'DEAM' | 'CRAM' | 'CREAS' | 'POLICIA' | 'HOSPITAL' | 'DEFENSORIA';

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
  notes?: string;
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

export type DisguiseMode = 'NONE' | 'CALCULATOR' | 'RECIPES' | 'WEATHER' | 'NOTES';

export type AppIconType = 'shield' | 'heart' | 'calculator' | 'utensils' | 'sun' | 'file' | 'flower' | 'sparkles' | 'book' | 'lock' | 'smile';

export interface AppCustomization {
  name: string;
  subtitle: string;
  icon: AppIconType;
}

export type UserStatus = 'active' | 'blocked' | 'pending';
export type UserRole = 'superadmin' | 'admin' | 'user';

export interface UserPermissions {
  canViewUsers: boolean;
  canCreateUsers: boolean;
  canEditUsers: boolean;
  canBlockUsers: boolean;
  canDeleteUsers: boolean;
  canManageRoles: boolean;
  canManagePermissions: boolean;
  canViewLogs: boolean;
  canExportData: boolean;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  phoneNumber?: string;
  formattedPhone?: string;
  photoURL?: string;
  createdAt: string;
  lastLoginAt: string;
  status: UserStatus;
  role: UserRole;
  permissions: UserPermissions;
  isVerified: boolean;
  blockedReason?: string;
  notes?: string;
  authProvider?: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  action:
    | 'LOGIN'
    | 'LOGOUT'
    | 'CREATE_USER'
    | 'UPDATE_USER'
    | 'BLOCK_USER'
    | 'UNBLOCK_USER'
    | 'DELETE_USER'
    | 'UPDATE_PERMISSIONS'
    | 'UPDATE_ROLE'
    | 'SOS_TRIGGERED';
  targetUserId?: string;
  targetUserName?: string;
  details: string;
  timestamp: string;
  metadata?: Record<string, any>;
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

declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}
