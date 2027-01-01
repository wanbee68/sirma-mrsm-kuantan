export type UserRole = 'super_admin' | 'admin' | 'setiausaha' | 'ahli';

export type AccessPortalKey =
  | 'super_admin'
  | 'admin'
  | 'setiausaha'
  | 'jurugambar'
  | 'juruvideografi'
  | 'pereka_bentuk'
  | 'jualan_pengedaran';

export type AhliUnit =
  | 'Penasihat'
  | 'Pengurusan Tertinggi'
  | 'Setiausaha'
  | 'Jurugambar'
  | 'Juruvideografi'
  | 'Pereka Bentuk'
  | 'Unit Jualan dan Pengedaran';

export type TaskStatus =
  | 'Belum Ditugaskan'
  | 'Sedang Dilakukan'
  | 'Selesai'
  | 'Belum Selesai'
  | 'Bermasalah';

export type NavSection =
  | 'organisasi'
  | 'carta'
  | 'senarai_tugas'
  | 'tugasan_saya'
  | 'memo'
  | 'arkib'
  | 'peristiwa'
  | 'catatan'
  | 'kod_akses';

export interface Member {
  id: string;
  name: string; // Nama ringkas / panggilan
  fullName: string; // Nama penuh rasmi daripada senarai SIRMA 2026/2027
  position: string; // Jawatan
  role: UserRole;
  portalKey: AccessPortalKey;
  unit: AhliUnit;
  accessCode: string; // Kod akses individu (pilihan tambahan)
  active: boolean;
  photoDataUrl?: string; // Gambar profil untuk Carta Organisasi Bergambar
  rankOrder: number; // Urutan ranking dalam Carta Organisasi (1 = paling atas)
  advisorSlot?: number; // Slot Guru Penasihat (Penasihat 1, 2, 3...) bagi Super Admin
}

export interface OrgDutyEntry {
  id: string;
  roleTitle: string; // Nama Jawatan / Unit dalam Organisasi
  rankOrder: number; // Susunan mengikut ranking organisasi
  duties: string[]; // Senarai tugas sebenar jawatan/unit
  manualNote: string; // Ruang catatan manual khas oleh Super Admin
  updatedAt: string;
  updatedBy: string;
}

export interface TaskItem {
  id: string;
  programName: string;
  taskDescription: string; // Ruang catat tugasan
  assigneeIds: string[]; // Member IDs dipilih dari dropdown
  manualAssigneeName?: string; // Jika nama dimasukkan manual
  assigneeRole: string; // Peranan petugas
  date: string; // YYYY-MM-DD
  endDate?: string;
  time: string; // HH:mm
  status: TaskStatus;
  weight: number; // Pemberat 1 - 100
  finalAction: string; // Catatan tindakan akhir
  problemNote: string; // Catatan sekiranya ada masalah
  verifiedBySuperAdmin: boolean;
  verifiedAt?: string;
  createdBy: string;
  createdAt: string;
  reportSentToAdvisor?: boolean;
}

export interface MemoRecord {
  id: string;
  memoNumber: string;
  recipients: string[];
  date: string;
  time: string;
  subject: string;
  paragraph1: string;
  paragraph2: string;
  includeEventDetails: boolean;
  eventDate?: string;
  eventTime?: string;
  eventVenue?: string;
  paragraph3: string;
  paragraph4: string;
  signatureDataUrl?: string;
  signerName: string;
  signerTitle: 'Setiausaha' | 'Penolong Setiausaha';
  createdBy: string;
  createdAt: string;
  verifiedBySuperAdmin: boolean;
}

export interface AttendeeEntry {
  name: string;
  position: string;
}

export interface AbsenteeEntry {
  name: string;
  reason: string;
}

export interface MinuteAgendaSection {
  code: '1.0' | '2.0' | '3.0' | '4.0' | '5.0';
  title: string;
  tableHeading: string;
  items: string[];
  action: string;
}

export interface MeetingMinute {
  id: string;
  session: string;
  bilNumber: string;
  year: string;
  title: string;
  meetingNumber: string;
  date: string;
  time: string;
  venue: string;
  presentMembers: AttendeeEntry[];
  absentMembers: AbsenteeEntry[];
  sections: MinuteAgendaSection[];
  signatureDataUrl?: string;
  preparedByName: string;
  preparedByTitle: 'Setiausaha' | 'Penolong Setiausaha';
  recipients: string[];
  createdAt: string;
  verifiedBySuperAdmin: boolean;
  chairperson?: string;
  attendees?: string[];
  agenda?: string[];
  decisions?: string;
  actionItems?: string;
  preparedBy?: string;
}

export interface ArchiveReport {
  id: string;
  title: string;
  category:
    | 'Laporan Tugasan'
    | 'Memo BKP SIRMA'
    | 'Minit Mesyuarat'
    | 'Laporan Aktiviti'
    | 'Laporan Catatan';
  date: string;
  submittedBy: string;
  summary: string;
  details: string;
  verifiedBySuperAdmin: boolean;
  relatedTaskIds?: string[];
  relatedMemoId?: string;
}

export interface PeristiwaItem {
  id: string;
  title: string;
  date: string;
  category:
    | 'Liputan Rasmi'
    | 'Aktiviti Pelajar'
    | 'Sukan & Kokurikulum'
    | 'Akademik'
    | 'Di Sebalik Tabir';
  location: string;
  summary: string;
  reporters: string;
  photoCount: number;
  videoClipCount: number;
  photos: string[]; // Sehingga 3 keping gambar muat naik manual (base64 data URL)
  status: 'Draf' | 'Sedia Untuk Sintesis' | 'Disahkan';
  createdBy: string;
  verifiedBySuperAdmin: boolean;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  targetAudience: string; // Untuk tindakan pihak lain (Penasihat, Presiden/Ketua Editor, Ahli lain, dsb.)
  category: 'Umum' | 'Masalah Tugasan' | 'Idea Majalah' | 'Peringatan' | 'Tindakan Segera';
  authorId: string;
  authorName: string;
  createdAt: string;
  pinned?: boolean;
}

export interface SchoolCalendarEvent {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  category: 'cuti' | 'peperiksaan' | 'aktiviti' | 'mesyuarat' | 'program';
  badge?: string;
}

export interface CalendarDayMeta {
  weekCycle?: 'α' | 'β';
  tags?: string[];
}

export interface OrgInfo {
  unitName: string;
  platformName: string;
  schoolName: string;
  motto: string;
  address: string;
  phone: string;
  email: string;
  vision: string;
  mission: string[];
  magazineTheme2027: string;
  publicationCycle: string;
}

export interface SirmaState {
  version: number;
  updatedAt: string;
  orgInfo: OrgInfo;
  portalAccessCodes: Record<AccessPortalKey, string>; // 7 Kod Akses Khas (Hanya dilihat & diurus Super Admin)
  members: Member[];
  orgDuties: OrgDutyEntry[]; // Senarai Tugas Sebenar dalam Organisasi (Manual oleh Super Admin sahaja)
  tasks: TaskItem[];
  memos: MemoRecord[];
  minutes: MeetingMinute[];
  archives: ArchiveReport[];
  peristiwa: PeristiwaItem[];
  notes: NoteItem[];
  secretaryNames: string[];
}
