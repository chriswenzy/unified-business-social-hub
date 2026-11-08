import { db } from './db.js';

/**
 * Role Permission Hierarchy:
 * OWNER > ADMINISTRATOR > MANAGER > SUPPORT_AGENT > ANALYST
 */
export const ROLES = {
  OWNER: 'OWNER',
  ADMINISTRATOR: 'ADMINISTRATOR',
  MANAGER: 'MANAGER',
  SUPPORT_AGENT: 'SUPPORT_AGENT',
  ANALYST: 'ANALYST',
};

export const ROLE_HIERARCHY = {
  [ROLES.OWNER]: 50,
  [ROLES.ADMINISTRATOR]: 40,
  [ROLES.MANAGER]: 30,
  [ROLES.SUPPORT_AGENT]: 20,
  [ROLES.ANALYST]: 10,
};

/**
 * Checks whether user has sufficient permission rank for a given required role.
 */
export function hasMinimumRole(userRole, requiredRole) {
  const userRank = ROLE_HIERARCHY[userRole] || 0;
  const requiredRank = ROLE_HIERARCHY[requiredRole] || 0;
  return userRank >= requiredRank;
}

/**
 * Verifies that a user belongs to a specific workspace and has the required minimum role.
 * Server-side authorization check for all tenant data operations.
 *
 * @param {string} userId - User ID
 * @param {string} workspaceId - Workspace ID
 * @param {string} [requiredRole='SUPPORT_AGENT'] - Minimum required role
 * @returns {Promise<{isMember: boolean, membership?: object, error?: string}>}
 */
export async function verifyWorkspaceAccess(userId, workspaceId, requiredRole = ROLES.SUPPORT_AGENT) {
  if (!userId || !workspaceId) {
    return { isMember: false, error: 'Missing userId or workspaceId' };
  }

  const membership = await db.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
    include: {
      workspace: {
        select: {
          id: true,
          name: true,
          businessId: true,
        },
      },
    },
  });

  if (!membership) {
    return { isMember: false, error: 'User is not a member of this workspace' };
  }

  if (!hasMinimumRole(membership.role, requiredRole)) {
    return {
      isMember: true,
      hasPermission: false,
      membership,
      error: `Insufficient permissions. Requires ${requiredRole}, user has ${membership.role}`,
    };
  }

  return {
    isMember: true,
    hasPermission: true,
    membership,
    workspace: membership.workspace,
    role: membership.role,
  };
}

/**
 * Helper to ensure queries always strictly filter by workspaceId to prevent cross-tenant data leaks.
 *
 * @param {object} whereClause - Existing Prisma query where clause
 * @param {string} workspaceId - Tenant workspace ID
 * @returns {object} Scoped where clause
 */
export function scopeToWorkspace(whereClause = {}, workspaceId) {
  if (!workspaceId) {
    throw new Error('SECURITY VIOLATION: workspaceId is mandatory for tenant-scoped operations.');
  }
  return {
    ...whereClause,
    workspaceId,
  };
}
