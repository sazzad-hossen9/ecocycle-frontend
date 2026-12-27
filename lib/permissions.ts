import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

/**
 * Mirrored Better Auth custom Access Control matching backend/src/lib/permissions.ts.
 * Exactly three roles exist: CUSTOMER, OPERATOR, and ADMIN.
 */
export const ac = createAccessControl({
  ...defaultStatements,
});

export const CUSTOMER = ac.newRole({
  user: [],
  session: [],
});

export const OPERATOR = ac.newRole({
  user: [],
  session: [],
});

export const ADMIN = ac.newRole({
  ...adminAc.statements,
});

export const roles = {
  CUSTOMER,
  OPERATOR,
  ADMIN,
};
