'use client';

import { useGatekeeperShortcut } from './HiddenAdminLogin';

export function AdminLoginWrapper() {
  const { GatekeeperComponent } = useGatekeeperShortcut();

  return <GatekeeperComponent />;
}
