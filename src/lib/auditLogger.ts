import { collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from './firebase';
import { AuditLog } from '../types';

export const SUPER_ADMIN_EMAILS = [
  'maria190505ef@gmail.com',
  'maria190505d@gmail.com',
];

export const SUPER_ADMIN_EMAIL = 'maria190505ef@gmail.com';


export interface LogAuditParams {
  actorId: string;
  actorName: string;
  actorEmail: string;
  action: AuditLog['action'];
  targetUserId?: string;
  targetUserName?: string;
  details: string;
  metadata?: Record<string, any>;
}

export async function logAuditEvent(params: LogAuditParams): Promise<string | null> {
  try {
    const logsCol = collection(db, 'audit_logs');
    const docData = {
      actorId: params.actorId || 'system',
      actorName: params.actorName || 'Sistema',
      actorEmail: params.actorEmail || 'sistema@sosmulher.app',
      action: params.action,
      targetUserId: params.targetUserId || null,
      targetUserName: params.targetUserName || null,
      details: params.details,
      metadata: params.metadata || {},
      timestamp: new Date().toISOString(),
      createdAtServer: serverTimestamp(),
    };

    const docRef = await addDoc(logsCol, docData);
    return docRef.id;
  } catch (error) {
    console.warn('Failed to record audit log:', error);
    return null;
  }
}

export function subscribeAuditLogs(
  callback: (logs: AuditLog[]) => void,
  maxLogs = 100
) {
  try {
    const q = query(
      collection(db, 'audit_logs'),
      orderBy('timestamp', 'desc'),
      limit(maxLogs)
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const logs: AuditLog[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            actorId: data.actorId || '',
            actorName: data.actorName || 'Usuário',
            actorEmail: data.actorEmail || '',
            action: data.action || 'UPDATE_USER',
            targetUserId: data.targetUserId || undefined,
            targetUserName: data.targetUserName || undefined,
            details: data.details || '',
            timestamp: data.timestamp || new Date().toISOString(),
            metadata: data.metadata || {},
          };
        });
        callback(logs);
      },
      (error) => {
        console.warn('Error listening to audit logs:', error);
      }
    );
  } catch (error) {
    console.warn('subscribeAuditLogs error:', error);
    return () => {};
  }
}
