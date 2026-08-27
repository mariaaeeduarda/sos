import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { AppUser, UserPermissions, UserRole, UserStatus } from '../types';
import { logAuditEvent, SUPER_ADMIN_EMAIL, SUPER_ADMIN_EMAILS } from './auditLogger';

export const DEFAULT_SUPERADMIN_PERMISSIONS: UserPermissions = {
  canViewUsers: true,
  canCreateUsers: true,
  canEditUsers: true,
  canBlockUsers: true,
  canDeleteUsers: true,
  canManageRoles: true,
  canManagePermissions: true,
  canViewLogs: true,
  canExportData: true,
};

export const DEFAULT_ADMIN_PERMISSIONS: UserPermissions = {
  canViewUsers: true,
  canCreateUsers: true,
  canEditUsers: true,
  canBlockUsers: true,
  canDeleteUsers: false,
  canManageRoles: false,
  canManagePermissions: false,
  canViewLogs: true,
  canExportData: true,
};

export const DEFAULT_USER_PERMISSIONS: UserPermissions = {
  canViewUsers: false,
  canCreateUsers: false,
  canEditUsers: false,
  canBlockUsers: false,
  canDeleteUsers: false,
  canManageRoles: false,
  canManagePermissions: false,
  canViewLogs: false,
  canExportData: false,
};

export function getDefaultPermissionsForRole(role: UserRole): UserPermissions {
  if (role === 'superadmin') return { ...DEFAULT_SUPERADMIN_PERMISSIONS };
  if (role === 'admin') return { ...DEFAULT_ADMIN_PERMISSIONS };
  return { ...DEFAULT_USER_PERMISSIONS };
}

/**
 * Ensures user record in Firestore exists and has appropriate role and permissions.
 */
export async function syncUserProfile(
  uid: string,
  email: string,
  name?: string,
  phone?: string,
  extra?: Partial<AppUser>
): Promise<AppUser> {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef).catch(() => null);
  const now = new Date().toISOString();

  const isSuperAdminEmail =
    SUPER_ADMIN_EMAILS.some((adm) => adm.toLowerCase() === email.toLowerCase().trim()) ||
    email.toLowerCase().trim() === 'maria190505ef@gmail.com' ||
    email.toLowerCase().trim() === 'maria190505d@gmail.com';

  let existingData = userSnap?.exists() ? (userSnap.data() as Partial<AppUser>) : null;

  // Determine role:
  let finalRole: UserRole = 'user';
  if (isSuperAdminEmail) {
    finalRole = 'superadmin';
  } else if (existingData?.role) {
    finalRole = existingData.role;
  }

  // Determine permissions
  let finalPermissions: UserPermissions =
    finalRole === 'superadmin'
      ? DEFAULT_SUPERADMIN_PERMISSIONS
      : existingData?.permissions || getDefaultPermissionsForRole(finalRole);

  const finalStatus: UserStatus =
    finalRole === 'superadmin' ? 'active' : existingData?.status || 'active';

  const userProfile: AppUser = {
    id: uid,
    name: name?.trim() || existingData?.name || 'Usuária Protegida',
    email: email.trim(),
    phone: phone?.trim() || existingData?.phone || existingData?.phoneNumber || '',
    phoneNumber: phone?.trim() || existingData?.phoneNumber || existingData?.phone || '',
    formattedPhone: existingData?.formattedPhone || phone || 'Conta de E-mail',
    photoURL: existingData?.photoURL || '',
    createdAt: existingData?.createdAt || now,
    lastLoginAt: now,
    status: finalStatus,
    role: finalRole,
    permissions: finalPermissions,
    isVerified: existingData?.isVerified ?? true,
    blockedReason: existingData?.blockedReason,
    notes: existingData?.notes,
    authProvider: existingData?.authProvider || 'email',
    ...extra,
  };

  try {
    await setDoc(userRef, userProfile, { merge: true });
  } catch (err) {
    console.warn('Could not update user profile in Firestore:', err);
  }

  return userProfile;
}

/**
 * Fetch all users in real-time
 */
export function subscribeAllUsers(callback: (users: AppUser[]) => void) {
  try {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const users: AppUser[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const role: UserRole = (data.role as UserRole) || 'user';
          return {
            id: docSnap.id,
            name: data.name || 'Usuário Sem Nome',
            email: data.email || '',
            phone: data.phone || data.phoneNumber || '',
            phoneNumber: data.phoneNumber || data.phone || '',
            formattedPhone: data.formattedPhone || data.phone || '',
            photoURL: data.photoURL || '',
            createdAt: data.createdAt || new Date().toISOString(),
            lastLoginAt: data.lastLoginAt || data.createdAt || new Date().toISOString(),
            status: (data.status as UserStatus) || 'active',
            role: role,
            permissions: data.permissions || getDefaultPermissionsForRole(role),
            isVerified: data.isVerified ?? true,
            blockedReason: data.blockedReason,
            notes: data.notes,
            authProvider: data.authProvider,
          };
        });
        callback(users);
      },
      (error) => {
        console.warn('Error subscribing to all users:', error);
      }
    );
  } catch (error) {
    console.warn('subscribeAllUsers error:', error);
    return () => {};
  }
}

/**
 * Admin: Create a new user record
 */
export async function createUserByAdmin(
  userData: {
    name: string;
    email: string;
    phone?: string;
    role: UserRole;
    status: UserStatus;
    permissions?: UserPermissions;
    notes?: string;
    photoURL?: string;
  },
  actor: { id: string; name: string; email: string; role: UserRole }
): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    // Only superadmin can create superadmin
    if (userData.role === 'superadmin' && actor.role !== 'superadmin') {
      return { success: false, error: 'Apenas um SUPER ADMIN pode criar outro SUPER ADMIN.' };
    }

    const newUid = 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const now = new Date().toISOString();

    const permissions = userData.permissions || getDefaultPermissionsForRole(userData.role);

    const newUser: AppUser = {
      id: newUid,
      name: userData.name.trim(),
      email: userData.email.trim().toLowerCase(),
      phone: userData.phone?.trim() || '',
      phoneNumber: userData.phone?.trim() || '',
      formattedPhone: userData.phone?.trim() || 'Cadastrado pelo Admin',
      photoURL: userData.photoURL || '',
      createdAt: now,
      lastLoginAt: now,
      status: userData.status,
      role: userData.role,
      permissions: permissions,
      isVerified: true,
      notes: userData.notes || '',
      authProvider: 'admin_created',
    };

    await setDoc(doc(db, 'users', newUid), newUser);

    await logAuditEvent({
      actorId: actor.id,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'CREATE_USER',
      targetUserId: newUid,
      targetUserName: newUser.name,
      details: `Criou o usuário "${newUser.name}" (${newUser.email}) com perfil ${newUser.role.toUpperCase()} e status ${newUser.status.toUpperCase()}.`,
      metadata: { role: newUser.role, status: newUser.status },
    });

    return { success: true, id: newUid };
  } catch (err: any) {
    console.error('Error in createUserByAdmin:', err);
    return { success: false, error: err.message || 'Erro ao criar usuário.' };
  }
}

/**
 * Admin: Update user details
 */
export async function updateUserByAdmin(
  targetUid: string,
  updates: Partial<AppUser>,
  actor: { id: string; name: string; email: string; role: UserRole }
): Promise<{ success: boolean; error?: string }> {
  try {
    const userRef = doc(db, 'users', targetUid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return { success: false, error: 'Usuário não encontrado.' };
    }

    const currentData = userSnap.data() as AppUser;

    // Protection: Admin cannot modify Super Admin
    if (currentData.role === 'superadmin' && actor.role !== 'superadmin') {
      return { success: false, error: 'Administradores não podem modificar a conta do SUPER ADMIN.' };
    }

    // Protection: Only Super Admin can promote to or demote from Super Admin
    if (updates.role === 'superadmin' && actor.role !== 'superadmin') {
      return { success: false, error: 'Apenas o SUPER ADMIN pode atribuir o cargo de SUPER ADMIN.' };
    }

    const updatePayload: Record<string, any> = { ...updates };
    if (updates.name) updatePayload.name = updates.name.trim();
    if (updates.email) updatePayload.email = updates.email.trim().toLowerCase();
    if (updates.phone) {
      updatePayload.phone = updates.phone.trim();
      updatePayload.phoneNumber = updates.phone.trim();
    }

    await updateDoc(userRef, updatePayload);

    await logAuditEvent({
      actorId: actor.id,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'UPDATE_USER',
      targetUserId: targetUid,
      targetUserName: updates.name || currentData.name,
      details: `Atualizou os dados do usuário "${currentData.name}".`,
      metadata: updates,
    });

    return { success: true };
  } catch (err: any) {
    console.error('Error updating user:', err);
    return { success: false, error: err.message || 'Falha ao atualizar usuário.' };
  }
}

/**
 * Admin: Block or Unblock user
 */
export async function toggleBlockUser(
  targetUid: string,
  block: boolean,
  reason: string,
  actor: { id: string; name: string; email: string; role: UserRole }
): Promise<{ success: boolean; error?: string }> {
  try {
    const userRef = doc(db, 'users', targetUid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return { success: false, error: 'Usuário não encontrado.' };
    }

    const currentData = userSnap.data() as AppUser;

    // Protection: Super Admin cannot be blocked by anyone
    if (currentData.role === 'superadmin') {
      return { success: false, error: 'O SUPER ADMIN não pode ser bloqueado.' };
    }

    // Protection: Normal admins cannot block other admins unless superadmin
    if (currentData.role === 'admin' && actor.role !== 'superadmin') {
      return { success: false, error: 'Apenas o SUPER ADMIN pode bloquear outros administradores.' };
    }

    const newStatus: UserStatus = block ? 'blocked' : 'active';

    await updateDoc(userRef, {
      status: newStatus,
      blockedReason: block ? reason.trim() || 'Bloqueado por ação administrativa.' : null,
    });

    await logAuditEvent({
      actorId: actor.id,
      actorName: actor.name,
      actorEmail: actor.email,
      action: block ? 'BLOCK_USER' : 'UNBLOCK_USER',
      targetUserId: targetUid,
      targetUserName: currentData.name,
      details: block
        ? `Bloqueou o usuário "${currentData.name}" (${currentData.email}). Motivo: ${reason || 'Não especificado'}`
        : `Desbloqueou o usuário "${currentData.name}" (${currentData.email}).`,
      metadata: { reason, newStatus },
    });

    return { success: true };
  } catch (err: any) {
    console.error('Error toggling block user:', err);
    return { success: false, error: err.message || 'Falha ao alterar status de bloqueio.' };
  }
}

/**
 * Admin: Delete user
 */
export async function deleteUserByAdmin(
  targetUid: string,
  actor: { id: string; name: string; email: string; role: UserRole }
): Promise<{ success: boolean; error?: string }> {
  try {
    const userRef = doc(db, 'users', targetUid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return { success: false, error: 'Usuário não encontrado.' };
    }

    const currentData = userSnap.data() as AppUser;

    // Protection: Super Admin cannot be deleted
    if (currentData.role === 'superadmin') {
      return { success: false, error: 'A conta do SUPER ADMIN não pode ser excluída.' };
    }

    // Protection: Admin cannot delete other admin unless superadmin
    if (currentData.role === 'admin' && actor.role !== 'superadmin') {
      return { success: false, error: 'Apenas o SUPER ADMIN pode excluir outros administradores.' };
    }

    await deleteDoc(userRef);

    await logAuditEvent({
      actorId: actor.id,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'DELETE_USER',
      targetUserId: targetUid,
      targetUserName: currentData.name,
      details: `Excluiu o usuário "${currentData.name}" (${currentData.email}, cargo: ${currentData.role}).`,
      metadata: { deletedUser: currentData },
    });

    return { success: true };
  } catch (err: any) {
    console.error('Error deleting user:', err);
    return { success: false, error: err.message || 'Falha ao excluir usuário.' };
  }
}

/**
 * Admin: Update user permissions
 */
export async function updateUserPermissions(
  targetUid: string,
  newPermissions: UserPermissions,
  actor: { id: string; name: string; email: string; role: UserRole }
): Promise<{ success: boolean; error?: string }> {
  try {
    const userRef = doc(db, 'users', targetUid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return { success: false, error: 'Usuário não encontrado.' };
    }

    const currentData = userSnap.data() as AppUser;

    // Protection: Admin cannot modify Super Admin permissions
    if (currentData.role === 'superadmin' && actor.role !== 'superadmin') {
      return { success: false, error: 'Não é permitido alterar as permissões do SUPER ADMIN.' };
    }

    await updateDoc(userRef, {
      permissions: newPermissions,
    });

    await logAuditEvent({
      actorId: actor.id,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'UPDATE_PERMISSIONS',
      targetUserId: targetUid,
      targetUserName: currentData.name,
      details: `Alterou a matriz de permissões do usuário "${currentData.name}".`,
      metadata: { permissions: newPermissions },
    });

    return { success: true };
  } catch (err: any) {
    console.error('Error updating permissions:', err);
    return { success: false, error: err.message || 'Falha ao atualizar permissões.' };
  }
}

/**
 * Admin: Update user role
 */
export async function updateUserRole(
  targetUid: string,
  newRole: UserRole,
  actor: { id: string; name: string; email: string; role: UserRole }
): Promise<{ success: boolean; error?: string }> {
  try {
    const userRef = doc(db, 'users', targetUid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return { success: false, error: 'Usuário não encontrado.' };
    }

    const currentData = userSnap.data() as AppUser;

    // Protection: Admin cannot change Super Admin role
    if (currentData.role === 'superadmin' && actor.role !== 'superadmin') {
      return { success: false, error: 'Não é permitido alterar o cargo do SUPER ADMIN.' };
    }

    // Protection: Only Super Admin can promote someone to Super Admin
    if (newRole === 'superadmin' && actor.role !== 'superadmin') {
      return { success: false, error: 'Apenas o SUPER ADMIN pode atribuir o cargo de SUPER ADMIN.' };
    }

    const newPermissions = getDefaultPermissionsForRole(newRole);

    await updateDoc(userRef, {
      role: newRole,
      permissions: newPermissions,
    });

    await logAuditEvent({
      actorId: actor.id,
      actorName: actor.name,
      actorEmail: actor.email,
      action: 'UPDATE_ROLE',
      targetUserId: targetUid,
      targetUserName: currentData.name,
      details: `Alterou o tipo de usuário de "${currentData.name}" de ${currentData.role.toUpperCase()} para ${newRole.toUpperCase()}.`,
      metadata: { oldRole: currentData.role, newRole },
    });

    return { success: true };
  } catch (err: any) {
    console.error('Error updating role:', err);
    return { success: false, error: err.message || 'Falha ao atualizar cargo.' };
  }
}
