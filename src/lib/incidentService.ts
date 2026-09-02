import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { IncidentRecord } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const LOCAL_STORAGE_INCIDENTS_PREFIX = 'sos_user_incidents_';

/**
 * Gets cached incidents from localStorage
 */
export function getLocalIncidents(userId: string): IncidentRecord[] {
  try {
    const raw = localStorage.getItem(`${LOCAL_STORAGE_INCIDENTS_PREFIX}${userId}`);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Could not read local incidents:', err);
  }
  return [];
}

/**
 * Saves incidents to localStorage cache
 */
export function saveLocalIncidents(userId: string, incidents: IncidentRecord[]) {
  try {
    localStorage.setItem(`${LOCAL_STORAGE_INCIDENTS_PREFIX}${userId}`, JSON.stringify(incidents));
  } catch (err) {
    console.warn('Could not save local incidents:', err);
  }
}

/**
 * Saves a new incident to Firestore under `/users/{userId}/incidents/{incidentId}`
 */
export async function saveIncidentRecord(
  userId: string,
  data: Omit<IncidentRecord, 'id' | 'userId' | 'createdAt'>
): Promise<IncidentRecord> {
  const incidentId = `inc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();

  const newRecord: IncidentRecord = {
    id: incidentId,
    userId,
    title: data.title.trim(),
    category: data.category,
    description: data.description.trim(),
    incidentDate: data.incidentDate,
    incidentTime: data.incidentTime,
    location: data.location?.trim() || '',
    latitude: data.latitude,
    longitude: data.longitude,
    aggressorInfo: data.aggressorInfo?.trim() || '',
    witnesses: data.witnesses?.trim() || '',
    hasEvidence: Boolean(data.hasEvidence),
    evidenceNotes: data.evidenceNotes?.trim() || '',
    createdAt: now,
    updatedAt: now,
  };

  // 1. Save to local storage cache immediately
  const existing = getLocalIncidents(userId);
  const updatedList = [newRecord, ...existing.filter((item) => item.id !== incidentId)];
  saveLocalIncidents(userId, updatedList);

  // 2. Persist to Firestore
  const path = `users/${userId}/incidents/${incidentId}`;
  try {
    const incidentDocRef = doc(db, 'users', userId, 'incidents', incidentId);
    await setDoc(incidentDocRef, newRecord);
  } catch (err) {
    console.error('Error saving incident to Firestore, stored locally:', err);
    // Even if remote write has network failure, local copy was saved
    try {
      handleFirestoreError(err, OperationType.CREATE, path);
    } catch {
      // Re-throw or allow local fallback
    }
  }

  return newRecord;
}

/**
 * Updates an existing incident record
 */
export async function updateIncidentRecord(
  userId: string,
  incidentId: string,
  data: Partial<Omit<IncidentRecord, 'id' | 'userId' | 'createdAt'>>
): Promise<IncidentRecord | null> {
  const existingList = getLocalIncidents(userId);
  const current = existingList.find((i) => i.id === incidentId);
  const now = new Date().toISOString();

  const updated: IncidentRecord = {
    ...(current || {
      id: incidentId,
      userId,
      title: '',
      category: 'OUTRO',
      description: '',
      incidentDate: new Date().toISOString().split('T')[0],
      incidentTime: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      createdAt: now,
    }),
    ...data,
    updatedAt: now,
  };

  // Update local
  const updatedList = existingList.map((item) => (item.id === incidentId ? updated : item));
  saveLocalIncidents(userId, updatedList);

  // Update Firestore
  const path = `users/${userId}/incidents/${incidentId}`;
  try {
    const incidentDocRef = doc(db, 'users', userId, 'incidents', incidentId);
    await updateDoc(incidentDocRef, {
      ...data,
      updatedAt: now,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }

  return updated;
}

/**
 * Fetches all incidents for a specific user from Firestore
 */
export async function fetchUserIncidents(userId: string): Promise<IncidentRecord[]> {
  const path = `users/${userId}/incidents`;
  try {
    const incidentsRef = collection(db, 'users', userId, 'incidents');
    const q = query(incidentsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    const remoteRecords: IncidentRecord[] = [];
    snapshot.forEach((docSnap) => {
      remoteRecords.push(docSnap.data() as IncidentRecord);
    });

    if (remoteRecords.length > 0) {
      saveLocalIncidents(userId, remoteRecords);
      return remoteRecords;
    }
  } catch (err) {
    console.warn('Could not fetch remote incidents, using local cache:', err);
  }

  return getLocalIncidents(userId);
}

/**
 * Deletes an incident record
 */
export async function deleteIncidentRecord(userId: string, incidentId: string): Promise<boolean> {
  // Remove from local
  const existingList = getLocalIncidents(userId);
  const filtered = existingList.filter((item) => item.id !== incidentId);
  saveLocalIncidents(userId, filtered);

  // Delete from Firestore
  const path = `users/${userId}/incidents/${incidentId}`;
  try {
    const incidentDocRef = doc(db, 'users', userId, 'incidents', incidentId);
    await deleteDoc(incidentDocRef);
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
    return false;
  }
}

/**
 * Subscribes to real-time updates of user incidents
 */
export function subscribeToUserIncidents(
  userId: string,
  onUpdate: (incidents: IncidentRecord[]) => void
): () => void {
  const path = `users/${userId}/incidents`;
  try {
    const incidentsRef = collection(db, 'users', userId, 'incidents');
    const q = query(incidentsRef, orderBy('createdAt', 'desc'));

    return onSnapshot(
      q,
      (snapshot) => {
        const records: IncidentRecord[] = [];
        snapshot.forEach((docSnap) => {
          records.push(docSnap.data() as IncidentRecord);
        });
        saveLocalIncidents(userId, records);
        onUpdate(records);
      },
      (error) => {
        console.error('Error in incident snapshot:', error);
        // Fallback to local
        onUpdate(getLocalIncidents(userId));
        handleFirestoreError(error, OperationType.GET, path);
      }
    );
  } catch (err) {
    onUpdate(getLocalIncidents(userId));
    return () => {};
  }
}
