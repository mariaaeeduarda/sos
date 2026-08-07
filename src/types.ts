export type ServiceCategory = 'DEAM' | 'CRAM' | 'CREAS' | 'POLICIA' | 'HOSPITAL' | 'DEFENSORIA';

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary?: boolean;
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
