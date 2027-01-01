import { AccessPortalKey, Member, UserRole } from '../types';

export interface PortalDefinition {
  key: AccessPortalKey;
  label: string;
  shortDesc: string;
  defaultRole: UserRole;
  unitLabel: Member['unit'];
}

export const ACCESS_PORTALS: PortalDefinition[] = [
  {
    key: 'super_admin',
    label: 'Super Admin',
    shortDesc: 'Guru Penasihat SKP SIRMA (Kawalan Penuh)',
    defaultRole: 'super_admin',
    unitLabel: 'Penasihat',
  },
  {
    key: 'admin',
    label: 'Admin',
    shortDesc: 'Pengerusi, Presiden / Ketua Pengarang & Timbalan',
    defaultRole: 'admin',
    unitLabel: 'Pengurusan Tertinggi',
  },
  {
    key: 'setiausaha',
    label: 'Setiausaha',
    shortDesc: 'Memo BKP SIRMA, Minit Mesyuarat & Pentadbiran',
    defaultRole: 'setiausaha',
    unitLabel: 'Setiausaha',
  },
  {
    key: 'jurugambar',
    label: 'Jurugambar',
    shortDesc: 'Unit Rakaman Foto & Liputan Lensa',
    defaultRole: 'ahli',
    unitLabel: 'Jurugambar',
  },
  {
    key: 'juruvideografi',
    label: 'Juruvideografi',
    shortDesc: 'Unit Rakaman Video & Suntingan Dokumentari',
    defaultRole: 'ahli',
    unitLabel: 'Juruvideografi',
  },
  {
    key: 'pereka_bentuk',
    label: 'Pereka Bentuk',
    shortDesc: 'Unit Reka Bentuk Grafik, Susun Atur & Editorial',
    defaultRole: 'ahli',
    unitLabel: 'Pereka Bentuk',
  },
  {
    key: 'jualan_pengedaran',
    label: 'Unit Jualan dan Pengedaran',
    shortDesc: 'Unit Pemasaran, Jualan & Pengedaran Majalah',
    defaultRole: 'ahli',
    unitLabel: 'Unit Jualan dan Pengedaran',
  },
];

export function getPortalLabel(portalKey: AccessPortalKey): string {
  return (
    ACCESS_PORTALS.find((p) => p.key === portalKey)?.label || 'Ahli SIRMA'
  );
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'super_admin':
      return 'Penasihat (Super Admin)';
    case 'admin':
      return 'Admin (Pengurusan & Editorial)';
    case 'setiausaha':
      return 'Setiausaha';
    case 'ahli':
      return 'Ahli Unit SIRMA';
  }
}

export function getRoleBadgeColor(role: UserRole): string {
  switch (role) {
    case 'super_admin':
      return 'bg-purple-900 text-amber-300 border-amber-400/50';
    case 'admin':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'setiausaha':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'ahli':
      return 'bg-amber-100 text-amber-900 border-amber-200';
  }
}

export function canManageAccessCodes(user: Member): boolean {
  return user.role === 'super_admin';
}

export function canManageMembers(user: Member): boolean {
  return user.role === 'super_admin';
}

export function canVerifyOrDeleteAll(user: Member): boolean {
  return user.role === 'super_admin';
}

export function canDownloadAllArchives(user: Member): boolean {
  return user.role === 'super_admin';
}

export function canCreateOrAssignTasks(user: Member): boolean {
  return user.role === 'super_admin' || user.role === 'admin';
}

export function canGenerateTaskPdfReport(user: Member): boolean {
  return user.role === 'super_admin' || user.role === 'admin';
}

export function canCreateMemoAndMinutes(user: Member): boolean {
  return user.role === 'setiausaha' || user.role === 'super_admin';
}

export function canUpdateAnyTaskStatus(user: Member): boolean {
  return user.role === 'super_admin' || user.role === 'admin';
}

export function generateRandomAccessCode(
  portalKey: AccessPortalKey,
  suffix = ''
): string {
  const map: Record<AccessPortalKey, string> = {
    super_admin: 'SA',
    admin: 'ADM',
    setiausaha: 'SU',
    jurugambar: 'FOTO',
    juruvideografi: 'VIDEO',
    pereka_bentuk: 'REKA',
    jualan_pengedaran: 'JUAL',
  };
  const clean = suffix
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 4);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SIRMA-${map[portalKey]}-${clean || rand}`;
}
