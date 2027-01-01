import React, { useState } from 'react';
import {
  Network,
  UserPlus,
  Edit3,
  Trash2,
  ClipboardList,
  ShieldAlert,
  Save,
  X,
  Award,
  Camera,
  ImageOff,
  ShieldPlus,
  Upload,
} from 'lucide-react';
import { AccessPortalKey, AhliUnit, Member, TaskItem } from '../types';
import {
  ACCESS_PORTALS,
  canManageMembers,
  generateRandomAccessCode,
  getPortalLabel,
  getRoleBadgeColor,
} from '../utils/permissions';
import { compressImageFile } from '../utils/imageUtils';

interface OrgChartSectionProps {
  members: Member[];
  tasks: TaskItem[];
  currentUser: Member;
  onSelectMemberTasks: (memberId: string) => void;
  onAddMember: (member: Member) => void;
  onUpdateMember: (member: Member) => void;
  onDeleteMember: (memberId: string) => void;
}

const ADVISOR_SLOTS: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const OrgChartSection: React.FC<OrgChartSectionProps> = ({
  members,
  tasks,
  currentUser,
  onSelectMemberTasks,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
}) => {
  const isSuperAdmin = canManageMembers(currentUser);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  const [fullName, setFullName] = useState('');
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [portalKey, setPortalKey] = useState<AccessPortalKey>('jurugambar');
  const [rankOrder, setRankOrder] = useState<number>(50);
  const [advisorSlot, setAdvisorSlot] = useState<number>(7);
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const usedAdvisorSlots = members
    .filter((m) => m.portalKey === 'super_admin' && m.advisorSlot)
    .map((m) => m.advisorSlot!);

  const nextAvailableAdvisorSlot =
    ADVISOR_SLOTS.find((slot) => !usedAdvisorSlots.includes(slot)) || null;

  const openAddAdvisorModal = () => {
    const slot = nextAvailableAdvisorSlot || advisors.length + 1;
    setEditingMember(null);
    setFullName('');
    setName('');
    setPortalKey('super_admin');
    setAdvisorSlot(slot);
    setRankOrder(slot);
    setPosition(`PENASIHAT ${slot}`);
    setPhotoDataUrl('');
    setModalOpen(true);
  };

  const openAddMemberModal = () => {
    setEditingMember(null);
    setFullName('');
    setName('');
    setPosition('');
    setPortalKey('jurugambar');
    setRankOrder(60);
    setPhotoDataUrl('');
    setModalOpen(true);
  };

  const openEditModal = (m: Member) => {
    setEditingMember(m);
    setFullName(m.fullName);
    setName(m.name);
    setPosition(m.position);
    setPortalKey(m.portalKey);
    setRankOrder(m.rankOrder || 50);
    setAdvisorSlot(m.advisorSlot || 1);
    setPhotoDataUrl(m.photoDataUrl || '');
    setModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file, 360, 360, 0.78);
      setPhotoDataUrl(compressed);
    } catch {
      alert('Gagal memuat naik gambar. Sila pilih fail gambar JPG/PNG/WEBP.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleQuickPhotoUpload = async (
    m: Member,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!isSuperAdmin) return;
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 360, 360, 0.78);
      onUpdateMember({ ...m, photoDataUrl: compressed });
    } catch {
      alert('Gagal memuat naik gambar.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    if (!fullName.trim() || !position.trim()) return;

    const portalMeta = ACCESS_PORTALS.find((p) => p.key === portalKey)!;
    const derivedShort =
      name.trim() || fullName.trim().split(' ').slice(0, 2).join(' ');
    const isAdvisor = portalKey === 'super_admin';
    const effectiveRank = isAdvisor ? advisorSlot : Number(rankOrder) || 50;

    if (editingMember) {
      onUpdateMember({
        ...editingMember,
        fullName: fullName.trim().toUpperCase(),
        name: derivedShort,
        position: position.trim(),
        portalKey,
        role: portalMeta.defaultRole,
        unit: portalMeta.unitLabel as AhliUnit,
        rankOrder: effectiveRank,
        advisorSlot: isAdvisor ? advisorSlot : undefined,
        photoDataUrl: photoDataUrl || undefined,
      });
    } else {
      const newMember: Member = {
        id: `mem-${Date.now()}`,
        fullName: fullName.trim().toUpperCase(),
        name: derivedShort,
        position: position.trim(),
        portalKey,
        role: portalMeta.defaultRole,
        unit: portalMeta.unitLabel as AhliUnit,
        accessCode: generateRandomAccessCode(portalKey, derivedShort),
        active: true,
        rankOrder: effectiveRank,
        advisorSlot: isAdvisor ? advisorSlot : undefined,
        photoDataUrl: photoDataUrl || undefined,
      };
      onAddMember(newMember);
    }
    setModalOpen(false);
  };

  const getMemberStats = (memberId: string) => {
    const memberTasks = tasks.filter((t) => t.assigneeIds.includes(memberId));
    const totalWeight = memberTasks.reduce((sum, t) => sum + t.weight, 0);
    return { count: memberTasks.length, totalWeight };
  };

  const byRank = (a: Member, b: Member) =>
    (a.rankOrder ?? 99) - (b.rankOrder ?? 99);

  // Strict Ranking Tiers for Carta Organisasi
  const advisors = members
    .filter((m) => m.portalKey === 'super_admin')
    .sort((a, b) => (a.advisorSlot ?? a.rankOrder ?? 9) - (b.advisorSlot ?? b.rankOrder ?? 9));

  const tierPengerusi = members
    .filter(
      (m) =>
        m.portalKey === 'admin' &&
        (m.position.toLowerCase().includes('pengerusi') ||
          (m.rankOrder >= 6 && m.rankOrder < 20))
    )
    .sort(byRank);

  const tierPresiden = members
    .filter(
      (m) =>
        m.portalKey === 'admin' &&
        !tierPengerusi.some((p) => p.id === m.id) &&
        (m.position.toLowerCase().includes('presiden') ||
          (m.rankOrder >= 20 && m.rankOrder < 30))
    )
    .sort(byRank);

  const tierTimbalan = members
    .filter(
      (m) =>
        m.portalKey === 'admin' &&
        !tierPengerusi.some((p) => p.id === m.id) &&
        !tierPresiden.some((p) => p.id === m.id)
    )
    .sort(byRank);

  const tierSetiausaha = members
    .filter((m) => m.portalKey === 'setiausaha')
    .sort(byRank);

  const unitGroups = [
    {
      title: 'Unit Jurugambar',
      list: members.filter((m) => m.portalKey === 'jurugambar').sort(byRank),
    },
    {
      title: 'Unit Juruvideografi',
      list: members
        .filter((m) => m.portalKey === 'juruvideografi')
        .sort(byRank),
    },
    {
      title: 'Unit Pereka Bentuk / Grafik & Editor',
      list: members.filter((m) => m.portalKey === 'pereka_bentuk').sort(byRank),
    },
    {
      title: 'Unit Jualan dan Pengedaran',
      list: members
        .filter((m) => m.portalKey === 'jualan_pengedaran')
        .sort(byRank),
    },
  ];

  const renderMemberCard = (m: Member, highlight = false, rankBadge?: string) => {
    const stats = getMemberStats(m.id);
    const initials = m.fullName
      .split(' ')
      .filter((w) => w && w !== 'BIN' && w !== 'BINTI')
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();

    return (
      <div
        key={m.id}
        className={`rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
          highlight
            ? 'bg-gradient-to-br from-[#2C0A3B] to-[#52186B] text-white border-[#F2C12E] shadow-lg'
            : 'bg-white border-slate-200 hover:border-[#431259] hover:shadow-md'
        }`}
      >
        <div className="flex flex-col items-center text-center gap-2.5">
          {rankBadge && (
            <span
              className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                highlight
                  ? 'bg-amber-400 text-[#2C0A3B]'
                  : 'bg-purple-100 text-[#431259]'
              }`}
            >
              {rankBadge}
            </span>
          )}

          {/* Portrait Photo Frame */}
          <div className="relative">
            <div
              className={`w-24 h-24 rounded-full overflow-hidden border-4 flex items-center justify-center shadow-md ${
                highlight
                  ? 'border-amber-400 bg-purple-950'
                  : 'border-purple-200 bg-purple-50'
              }`}
            >
              {m.photoDataUrl ? (
                <img
                  src={m.photoDataUrl}
                  alt={m.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span
                  className={`text-xl font-extrabold ${
                    highlight ? 'text-amber-300' : 'text-[#431259]'
                  }`}
                >
                  {initials}
                </span>
              )}
            </div>

            {isSuperAdmin && (
              <label
                title="Muat naik gambar ahli (Super Admin sahaja)"
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-amber-400 hover:bg-amber-300 text-[#2C0A3B] shadow-md flex items-center justify-center cursor-pointer border-2 border-white transition-transform hover:scale-105"
              >
                <Camera className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleQuickPhotoUpload(m, e)}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Dedicated visible Upload Photo button for Super Admin ONLY */}
          {isSuperAdmin && (
            <label
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer inline-flex items-center gap-1 transition-colors ${
                highlight
                  ? 'bg-white/15 hover:bg-white/25 text-amber-200 border border-amber-300/40'
                  : 'bg-purple-50 hover:bg-purple-100 text-[#431259] border border-purple-200'
              }`}
            >
              <Upload className="w-3 h-3" />
              {m.photoDataUrl ? 'Tukar Gambar' : 'Muat Naik Gambar'}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleQuickPhotoUpload(m, e)}
                className="hidden"
              />
            </label>
          )}

          <div className="space-y-1 w-full">
            <h4
              className={`font-extrabold text-xs sm:text-sm leading-snug uppercase ${
                highlight ? 'text-white' : 'text-slate-900'
              }`}
            >
              {m.fullName}
            </h4>
            <p
              className={`text-xs font-bold leading-snug ${
                highlight ? 'text-amber-300' : 'text-[#431259]'
              }`}
            >
              {m.position}
            </p>
            <div className="pt-1">
              <span
                className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  highlight
                    ? 'bg-white/15 text-amber-200 border-amber-300/40'
                    : getRoleBadgeColor(m.role)
                }`}
              >
                {getPortalLabel(m.portalKey)}
              </span>
            </div>
          </div>
        </div>

        <div
          className={`pt-2.5 border-t flex items-center justify-between gap-2 ${
            highlight ? 'border-white/15' : 'border-slate-100'
          }`}
        >
          <div className="text-[11px] flex items-center gap-1.5">
            <span className={highlight ? 'text-purple-200' : 'text-slate-500'}>
              <strong>{stats.count}</strong> tugas
            </span>
            <span className={highlight ? 'text-amber-300' : 'text-amber-700'}>
              • Pemberat: <strong>{stats.totalWeight}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1">
            {isSuperAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => openEditModal(m)}
                  title="Sunting nama penuh, jawatan, ranking & gambar (SA)"
                  className={`p-1.5 rounded-lg transition-colors ${
                    highlight
                      ? 'hover:bg-white/15 text-amber-200'
                      : 'hover:bg-purple-100 text-slate-600 hover:text-[#431259]'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                {m.id !== currentUser.id && (
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Padam "${m.fullName}" daripada Carta Organisasi SIRMA?`
                        )
                      ) {
                        onDeleteMember(m.id);
                      }
                    }}
                    title="Padam ahli (Super Admin)"
                    className={`p-1.5 rounded-lg transition-colors ${
                      highlight
                        ? 'hover:bg-red-500/30 text-red-200'
                        : 'hover:bg-red-100 text-slate-500 hover:text-red-600'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              onClick={() => onSelectMemberTasks(m.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors ${
                highlight
                  ? 'bg-amber-400 hover:bg-amber-300 text-[#2C0A3B]'
                  : 'bg-purple-50 hover:bg-[#431259] text-[#431259] hover:text-white'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Tugas
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-[#431259] flex items-center gap-2">
            <Network className="w-6 h-6" />
            Carta Organisasi Bergambar Mengikut Ranking — SIRMA 2026/2027
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Disusun mengikut hierarki ranking carta rasmi daripada Guru Penasihat (Penasihat 1–5) hingga unit operasi.
          </p>
        </div>

        {isSuperAdmin ? (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!nextAvailableAdvisorSlot}
              onClick={openAddAdvisorModal}
              className="px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-[#2C0A3B] text-xs font-extrabold flex items-center gap-1.5 shadow-sm"
            >
              <ShieldPlus className="w-4 h-4" />
              {nextAvailableAdvisorSlot
                ? `Tambah Guru Penasihat (Penasihat ${nextAvailableAdvisorSlot})`
                : 'Slot Penasihat 1–5 Penuh'}
            </button>
            <button
              type="button"
              onClick={openAddMemberModal}
              className="px-3.5 py-2.5 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <UserPlus className="w-4 h-4 text-amber-300" />
              Tambah Ahli & Gambar
            </button>
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 bg-slate-100 px-3 py-2 rounded-xl">
            <ShieldAlert className="w-4 h-4 text-[#431259]" />
            Paparan sahaja — Muat naik gambar & suntingan carta hanya untuk Super Admin
          </div>
        )}
      </div>

      {/* RANKING 1: GURU PENASIHAT (SUPER ADMIN) */}
      <section className="space-y-3">
        <div className="flex items-center justify-center gap-2">
          <Award className="w-4 h-4 text-[#431259]" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#431259]">
            Ranking 1 — Guru Penasihat SKP SIRMA (Super Admin) [{advisors.length}]
          </h3>
        </div>
        <div
          className={`grid gap-4 mx-auto ${
            advisors.length === 1
              ? 'max-w-sm grid-cols-1'
              : advisors.length === 2
              ? 'max-w-2xl grid-cols-1 sm:grid-cols-2'
              : 'max-w-6xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {advisors.map((m, i) =>
            renderMemberCard(
              m,
              true,
              `Penasihat ${m.advisorSlot || i + 1} (Super Admin)`
            )
          )}
        </div>
      </section>

      <div className="flex justify-center">
        <div className="h-6 w-0.5 bg-purple-300 rounded-full" />
      </div>

      {/* RANKING 2: PENGERUSI */}
      {tierPengerusi.length > 0 && (
        <>
          <section className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 text-center">
              Ranking 2 — Pengerusi (Admin)
            </h3>
            <div className="max-w-sm mx-auto">
              {tierPengerusi.map((m) =>
                renderMemberCard(m, false, 'Ranking 2 • Pengerusi')
              )}
            </div>
          </section>
          <div className="flex justify-center">
            <div className="h-6 w-0.5 bg-purple-300 rounded-full" />
          </div>
        </>
      )}

      {/* RANKING 3 & 4: PRESIDEN / KETUA PENGARANG & TIMBALAN */}
      {(tierPresiden.length > 0 || tierTimbalan.length > 0) && (
        <>
          <section className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 text-center">
              Ranking 3 & 4 — Presiden / Ketua Pengarang & Timbalan Ketua Pengarang (Admin)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
              {tierPresiden.map((m) =>
                renderMemberCard(m, false, 'Ranking 3 • Presiden')
              )}
              {tierTimbalan.map((m) =>
                renderMemberCard(m, false, 'Ranking 4 • Timbalan')
              )}
            </div>
          </section>
          <div className="flex justify-center">
            <div className="h-6 w-0.5 bg-purple-300 rounded-full" />
          </div>
        </>
      )}

      {/* RANKING 5: SETIAUSAHA & PENOLONG SETIAUSAHA */}
      {tierSetiausaha.length > 0 && (
        <>
          <section className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 text-center">
              Ranking 5 — Setiausaha & Penolong Setiausaha
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
              {tierSetiausaha.map((m, idx) =>
                renderMemberCard(
                  m,
                  false,
                  idx === 0 ? 'Ranking 5 • Setiausaha' : 'Ranking 5 • Pen. Setiausaha'
                )
              )}
            </div>
          </section>
          <div className="flex justify-center">
            <div className="h-6 w-0.5 bg-purple-300 rounded-full" />
          </div>
        </>
      )}

      {/* RANKING 6: KETUA UNIT & AHLI UNIT */}
      <div className="space-y-6">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 text-center">
          Ranking 6 — Ketua Unit & Ahli Unit Operasi SIRMA
        </h3>
        {unitGroups.map(
          (group) =>
            group.list.length > 0 && (
              <section key={group.title} className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#431259] border-b border-purple-100 pb-1.5">
                  {group.title} ({group.list.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {group.list.map((m, idx) =>
                    renderMemberCard(
                      m,
                      false,
                      idx === 0 && m.position.toLowerCase().includes('ketua')
                        ? 'Ketua Unit'
                        : `Ahli Unit #${idx + 1}`
                    )
                  )}
                </div>
              </section>
            )
        )}
      </div>

      {/* Modal Add / Edit Member or Guru Penasihat (Super Admin ONLY) */}
      {modalOpen && isSuperAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-6">
            <div className="bg-[#431259] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base">
                {editingMember
                  ? 'Sunting Profil Ahli, Ranking & Gambar'
                  : portalKey === 'super_admin'
                  ? 'Tambah Guru Penasihat Baharu (Super Admin)'
                  : 'Tambah Ahli Baharu SIRMA'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm">
              {/* Photo Upload Preview */}
              <div className="flex items-center gap-4 bg-purple-50/60 border border-purple-100 rounded-xl p-3.5">
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-purple-300 bg-white flex items-center justify-center shrink-0">
                  {photoDataUrl ? (
                    <img
                      src={photoDataUrl}
                      alt="Pratonton"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Camera className="w-7 h-7 text-purple-300" />
                  )}
                </div>
                <div className="space-y-1.5 flex-1">
                  <div className="text-xs font-bold text-[#431259]">
                    Muat Naik Gambar Carta Organisasi (SA Sahaja)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label className="px-3 py-1.5 rounded-lg bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-amber-300" />
                      {uploadingPhoto ? 'Memproses...' : 'Pilih Gambar'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    {photoDataUrl && (
                      <button
                        type="button"
                        onClick={() => setPhotoDataUrl('')}
                        className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <ImageOff className="w-3.5 h-3.5" /> Buang
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Penuh Rasmi *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: CIKGU AHMAD BIN ALI"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-[#431259] outline-none uppercase font-semibold text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kategori Petugas (Portal) *
                  </label>
                  <select
                    value={portalKey}
                    onChange={(e) => {
                      const val = e.target.value as AccessPortalKey;
                      setPortalKey(val);
                      if (val === 'super_admin' && !editingMember) {
                        const slot = nextAvailableAdvisorSlot || 5;
                        setAdvisorSlot(slot);
                        setPosition(
                          `Penasihat ${slot} — Guru Penasihat SIRMA (Super Admin)`
                        );
                      }
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                  >
                    {ACCESS_PORTALS.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                {portalKey === 'super_admin' ? (
                  <div>
                    <label className="block text-xs font-bold text-[#431259] mb-1">
                      Slot Guru Penasihat *
                    </label>
                    <select
                      value={advisorSlot}
                      onChange={(e) => {
                        const slot = Number(e.target.value);
                        setAdvisorSlot(slot);
                        setRankOrder(slot);
                        if (!editingMember) {
                          setPosition(`PENASIHAT ${slot}`);
                        }
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-purple-300 bg-purple-50 text-xs font-bold text-[#431259]"
                    >
                      {ADVISOR_SLOTS.map((s) => {
                        const takenByOther =
                          usedAdvisorSlots.includes(s) &&
                          editingMember?.advisorSlot !== s;
                        return (
                          <option key={s} value={s} disabled={takenByOther}>
                            Penasihat {s} {takenByOther ? '(Telah Diisi)' : '(Tersedia)'}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Urutan Ranking Carta (No. Kecil = Atas)
                    </label>
                    <input
                      type="number"
                      min={6}
                      max={99}
                      value={rankOrder}
                      onChange={(e) => setRankOrder(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Panggilan (Pilihan)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Cikgu Ahmad"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Jawatan Rasmi *
                  </label>
                  <input
                    type="text"
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="Contoh: Penasihat 2 — Guru Penasihat SIRMA"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-[#431259] outline-none text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  Simpan Profil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
