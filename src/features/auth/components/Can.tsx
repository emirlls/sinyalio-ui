import type { ReactNode } from 'react';
import type { PermissionName } from '@/shared/domain/permissions';
import { usePermissions } from '../queries';

interface CanProps {
  permission: PermissionName | PermissionName[];
  when?: boolean;
  children: ReactNode;
  fallback?: ReactNode;
}

/** Renders children only when the user holds every listed permission (and `when` holds). */
export function Can({ permission, when = true, children, fallback = null }: CanProps) {
  const { hasAll } = usePermissions();
  const required = Array.isArray(permission) ? permission : [permission];
  return <>{when && hasAll(...required) ? children : fallback}</>;
}
