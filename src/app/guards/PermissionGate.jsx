import React from "react";
import { Outlet } from "react-router-dom";
import { useAuthStore } from "@/store";
import { ROLES } from "@/lib/constants";
import { hasPermission, isSuperAdmin } from "@/lib/permissions";
import { Forbidden } from "@/pages/Forbidden";

export function PermissionGate({
  permission,
  allowedRoles,
  superAdminOnly = false,
  fallback,
  children,
}) {
  const { role } = useAuthStore();

  const isSuper = isSuperAdmin(role);

  let isAllowed = false;

  if (isSuper) {
    // Super admin has full unconstrained platform authority
    isAllowed = true;
  } else if (superAdminOnly) {
    isAllowed = false;
  } else if (allowedRoles && Array.isArray(allowedRoles)) {
    isAllowed = allowedRoles.includes(role);
  } else if (permission) {
    isAllowed = hasPermission(role, permission);
  } else {
    isAllowed = true;
  }

  if (!isAllowed) {
    if (fallback) {
      return fallback;
    }
    return (
      <Forbidden
        requiredPermission={
          permission || (superAdminOnly ? "SUPER_ADMIN PRIVILEGE" : undefined)
        }
      />
    );
  }

  return children ? children : <Outlet />;
}

export default PermissionGate;
