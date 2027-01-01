import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  BookOpen,
  ShieldCheck,
  Users,
  ClipboardCheck,
  FileText,
  Edit3,
  Save,
  X,
  Award,
  Briefcase,
  Coins,
  CheckCircle2,
  UserCog,
} from 'lucide-react';
import { AccessPortalKey, AhliUnit, Member, OrgInfo, SirmaState } from '../types';
import { SIRMA_HANDBOOK } from '../data/sirmaHandbook';
import { ACCESS_PORTALS, canManageMembers, canVerifyOrDeleteAll } from '../utils/permissions';

interface OrgInfoSectionProps {
  state: SirmaState;
  currentUser: Member;
  onUpdateOrgInfo: (updated: OrgInfo) => void;
  onUpdateMember: (member: Member) => void;
  onNavigate: (
    section: 'carta' | 'senarai_tugas' | 'memo' | 'arkib' | 'kod_akses'
  ) => void;
}

type HandbookTab =
  | 'pengenalan'
  | 'peranan'
  | 'skop'
  | 'pemilihan'
  | 'kewangan'
  | 'senarai_ahli';

export const OrgInfoSection: React.FC<OrgInfoSectionProps> = ({
  state,
  currentUser,
  onUpdateOrgInfo,
  onUpdateMember,
  onNavigate,
}) => {
  const isSuperAdmin = canVerifyOrDeleteAll(currentUser);
  const canEditRoster = canManageMembers(currentUser);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<OrgInfo>(state.orgInfo);
  const [handbookTab, setHandbookTab] = useState<HandbookTab>('pengenalan');

  // Inline Super Admin editor for Member Name & Position in Organisasi
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editShortName, setEditShortName] = useState('');
  const [editPosition, setEditPosition] = useState('');
  const [editPortalKey, setEditPortalKey] = useState<AccessPortalKey>('jurugambar');

  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.status === 'Selesai').length;
  const problemTasks = state.tasks.filter((t) => t.status === 'Bermasalah').length;
  const activeMembers = state.members.filter((m) => m.active).length;

  const handleSaveOrg = () => {
    onUpdateOrgInfo(draft);
    setEditing(false);
  };

  const startEditMember = (m: Member) => {
    setEditingMemberId(m.id);
    setEditFullName(m.fullName);
    setEditShortName(m.name);
    setEditPosition(m.position);
    setEditPortalKey(m.portalKey);
  };

  const saveEditMember = (m: Member) => {
    if (!editFullName.trim() || !editPosition.trim()) return;
    const portalMeta = ACCESS_PORTALS.find((p) => p.key === editPortalKey)!;
    onUpdateMember({
      ...m,
      fullName: editFullName.trim().toUpperCase(),
      name: editShortName.trim() || editFullName.trim().split(' ')[0],
      position: editPosition.trim(),
      portalKey: editPortalKey,
      role: portalMeta.defaultRole,
      unit: portalMeta.unitLabel as AhliUnit,
    });
    setEditingMemberId(null);
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#2C0A3B] via-[#431259] to-[#6B2A85] text-white p-6 sm:p-8 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 text-xs font-bold">
              <BookOpen className="w-3.5 h-3.5" />
              {SIRMA_HANDBOOK.header.agency}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              {state.orgInfo.unitName} ({state.orgInfo.platformName})
            </h2>
            <p className="text-sm sm:text-base text-purple-100 font-medium">
              {state.orgInfo.schoolName} • {state.orgInfo.motto}
            </p>
            <div className="pt-2 flex flex-wrap gap-2.5 text-xs text-purple-100/90">
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                <MapPin className="w-3.5 h-3.5 text-amber-300" />
                {state.orgInfo.address}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                <Phone className="w-3.5 h-3.5 text-amber-300" />
                {state.orgInfo.phone}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                <Mail className="w-3.5 h-3.5 text-amber-300" />
                {state.orgInfo.email}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            {isSuperAdmin && !editing && (
              <button
                type="button"
                onClick={() => {
                  setDraft(state.orgInfo);
                  setEditing(true);
                }}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#2C0A3B] font-bold text-xs flex items-center gap-1.5 shadow"
              >
                <Edit3 className="w-4 h-4" />
                Sunting Maklumat Organisasi
              </button>
            )}
            <div className="text-xs text-purple-200 bg-black/25 px-3 py-1.5 rounded-lg">
              Tema 2027:{' '}
              <strong className="text-white">
                {state.orgInfo.magazineTheme2027}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Super Admin Quick Edit Org Panel */}
      {editing && isSuperAdmin && (
        <div className="bg-white rounded-2xl border-2 border-[#431259] p-5 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#431259] flex items-center gap-2">
              <Edit3 className="w-4 h-4" /> Sunting Maklumat Rasmi SIRMA
            </h3>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="p-1.5 rounded-lg hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Tema Majalah Sintesis 2027
              </label>
              <input
                type="text"
                value={draft.magazineTheme2027}
                onChange={(e) =>
                  setDraft({ ...draft, magazineTheme2027: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Motto
              </label>
              <input
                type="text"
                value={draft.motto}
                onChange={(e) => setDraft({ ...draft, motto: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Visi Organisasi
              </label>
              <textarea
                rows={2}
                value={draft.vision}
                onChange={(e) => setDraft({ ...draft, vision: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSaveOrg}
              className="px-4 py-2 rounded-lg bg-[#431259] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" /> Simpan Perubahan
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('carta')}
          className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#431259] shadow-sm text-left transition-all"
        >
          <div className="flex items-center justify-between text-purple-700 mb-2">
            <Users className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase bg-purple-100 px-2 py-0.5 rounded-full">
              Organisasi
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {activeMembers}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Ahli SIRMA 2026/2027</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('senarai_tugas')}
          className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#431259] shadow-sm text-left transition-all"
        >
          <div className="flex items-center justify-between text-emerald-700 mb-2">
            <ClipboardCheck className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase bg-emerald-100 px-2 py-0.5 rounded-full">
              Tugasan
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {completedTasks} / {totalTasks}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            Selesai {problemTasks > 0 ? `(${problemTasks} bermasalah)` : ''}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('memo')}
          className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#431259] shadow-sm text-left transition-all"
        >
          <div className="flex items-center justify-between text-indigo-700 mb-2">
            <FileText className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase bg-indigo-100 px-2 py-0.5 rounded-full">
              Memo & Minit
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {state.memos.length + state.minutes.length}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {state.memos.length} Memo • {state.minutes.length} Minit Mesyuarat
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(isSuperAdmin ? 'kod_akses' : 'arkib')}
          className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#431259] shadow-sm text-left transition-all"
        >
          <div className="flex items-center justify-between text-amber-700 mb-2">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase bg-amber-100 px-2 py-0.5 rounded-full">
              {isSuperAdmin ? 'Kod Akses' : 'Arkib'}
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {isSuperAdmin ? '7 Portal' : state.archives.length}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {isSuperAdmin
              ? 'Urus Kod Akses Khas'
              : 'Rekod Arkib Aktiviti SIRMA'}
          </div>
        </button>
      </div>

      {/* BUKU PANDUAN PENGURUSAN DAN PENTADBIRAN SIRMA (MARA) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-[#431259] to-[#6B2A85] px-5 py-4 text-white">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            {SIRMA_HANDBOOK.header.agency}
          </div>
          <h3 className="text-base sm:text-lg font-extrabold mt-0.5">
            {SIRMA_HANDBOOK.header.documentTitle}
          </h3>
        </div>

        {/* Handbook Navigation Tabs */}
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 flex flex-wrap gap-1.5">
          {(
            [
              ['pengenalan', 'Pengenalan, Misi & Objektif'],
              ['peranan', 'Peranan SIRMA'],
              ['skop', 'Skop & Bidang Tugas (1–12)'],
              ['pemilihan', 'JK Kecil Biro & Pemilihan AJK'],
              ['kewangan', 'Sumber Kewangan & Aktiviti'],
              ['senarai_ahli', `Senarai Ahli & Jawatan (${state.members.length})`],
            ] as [HandbookTab, string][]
          ).map(([key, lbl]) => (
            <button
              key={key}
              type="button"
              onClick={() => setHandbookTab(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                handbookTab === key
                  ? 'bg-[#431259] text-amber-300 shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-purple-50'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6">
          {/* TAB 1: PENGENALAN, MISI & OBJEKTIF */}
          {handbookTab === 'pengenalan' && (
            <div className="space-y-6 text-sm text-slate-700">
              <div className="space-y-2">
                <h4 className="text-base font-extrabold text-[#431259]">
                  {SIRMA_HANDBOOK.pengenalan.heading}
                </h4>
                <p className="leading-relaxed bg-purple-50/50 border border-purple-100 rounded-xl p-4">
                  {SIRMA_HANDBOOK.pengenalan.body}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                  <h5 className="font-extrabold text-[#431259] flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-600" />
                    Misi Utama SIRMA
                  </h5>
                  <p className="text-xs text-slate-600">
                    {SIRMA_HANDBOOK.misiIntro}
                  </p>
                  <ul className="space-y-2 text-xs">
                    {SIRMA_HANDBOOK.misiList.map((m, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-extrabold text-[#431259]">
                          {String.fromCharCode(97 + i)})
                        </span>
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                  <h5 className="font-extrabold text-[#431259] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Objektif-Objektif SIRMA
                  </h5>
                  <p className="text-xs text-slate-600">
                    {SIRMA_HANDBOOK.objektifIntro}
                  </p>
                  <ul className="space-y-2 text-xs">
                    {SIRMA_HANDBOOK.objektifList.map((o, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-extrabold text-[#431259]">
                          {String.fromCharCode(97 + i)})
                        </span>
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PERANAN SIRMA */}
          {handbookTab === 'peranan' && (
            <div className="space-y-4 text-sm text-slate-700">
              <p className="text-xs sm:text-sm leading-relaxed bg-purple-50/50 border border-purple-100 rounded-xl p-4">
                {SIRMA_HANDBOOK.perananIntro}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SIRMA_HANDBOOK.perananList.map((sec, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 p-4 space-y-2.5"
                  >
                    <div className="font-extrabold text-xs sm:text-sm text-[#431259] flex items-start gap-2">
                      <span className="w-6 h-6 rounded-full bg-[#431259] text-amber-300 text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{sec.title}</span>
                    </div>
                    <ul className="space-y-1.5 pl-8 list-disc text-xs text-slate-700">
                      {sec.items.map((it, i) => (
                        <li key={i}>{it}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SKOP DAN BIDANG TUGAS (1–12) */}
          {handbookTab === 'skop' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[#431259]">
                <Briefcase className="w-5 h-5" />
                <h4 className="font-extrabold text-base">
                  Skop dan Bidang Tugas Rasmi SIRMA (12 Jawatan & Unit)
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SIRMA_HANDBOOK.skopTugas.map((scope) => (
                  <div
                    key={scope.number}
                    className="rounded-xl border border-slate-200 p-4 space-y-2 hover:border-purple-300 transition-colors"
                  >
                    <div className="font-extrabold text-sm text-[#431259] border-b border-slate-100 pb-1.5">
                      {scope.number}. {scope.roleTitle}
                    </div>
                    <ol className="space-y-1 text-xs text-slate-700 list-decimal pl-5">
                      {scope.duties.map((d, i) => (
                        <li key={i} className="leading-relaxed">
                          {d}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: JAWATANKUASA KECIL BIRO & PEMILIHAN AJK */}
          {handbookTab === 'pemilihan' && (
            <div className="space-y-5 text-xs sm:text-sm text-slate-700">
              <div className="rounded-xl border border-purple-200 bg-purple-50/40 p-4 space-y-2">
                <h4 className="font-extrabold text-[#431259] text-sm">
                  Jawatankuasa Kecil Biro
                </h4>
                <p className="text-xs">{SIRMA_HANDBOOK.jkKecilBiro.intro}</p>
                <ul className="space-y-1 pl-4 text-xs">
                  {SIRMA_HANDBOOK.jkKecilBiro.items.map((it, i) => (
                    <li key={i}>
                      <strong>{String.fromCharCode(97 + i)})</strong> {it}
                    </li>
                  ))}
                </ul>
                <p className="text-xs italic text-purple-900 pt-1">
                  {SIRMA_HANDBOOK.jkKecilBiro.note}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                  <h4 className="font-extrabold text-[#431259] text-sm">
                    Garis Panduan Pemilihan Ahli Jawatankuasa SIRMA
                  </h4>
                  <p className="text-xs text-slate-600">
                    {SIRMA_HANDBOOK.pemilihanAjk.intro}
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5 text-xs">
                    {SIRMA_HANDBOOK.pemilihanAjk.garisPanduan.map((g, i) => (
                      <li key={i}>{g}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                  <h4 className="font-extrabold text-[#431259] text-sm">
                    Kriteria Pemilihan AJK SIRMA
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-xs">
                    {SIRMA_HANDBOOK.pemilihanAjk.kriteria.map((k, i) => (
                      <li key={i}>{k}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SUMBER KEWANGAN & PERANCANGAN AKTIVITI */}
          {handbookTab === 'kewangan' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs sm:text-sm text-slate-700">
              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-5 space-y-2.5">
                <h4 className="font-extrabold text-amber-950 flex items-center gap-2 text-sm">
                  <Coins className="w-4 h-4 text-amber-700" />
                  Sumber Kewangan SIRMA
                </h4>
                {SIRMA_HANDBOOK.sumberKewangan.map((p, i) => (
                  <p key={i} className="text-xs leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>

              <div className="rounded-xl border border-purple-200 bg-purple-50/40 p-5 space-y-2.5">
                <h4 className="font-extrabold text-[#431259] text-sm">
                  Perancangan Aktiviti SIRMA
                </h4>
                <p className="text-xs leading-relaxed">
                  {SIRMA_HANDBOOK.perancanganAktiviti.intro}
                </p>
                <ol className="list-[lower-roman] pl-5 space-y-1.5 text-xs font-semibold text-slate-800">
                  {SIRMA_HANDBOOK.perancanganAktiviti.items.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {/* TAB 6: SENARAI AHLI & JAWATAN (BOLEH SUNTING OLEH SUPER ADMIN SAHAJA) */}
          {handbookTab === 'senarai_ahli' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-extrabold text-[#431259] text-sm flex items-center gap-1.5">
                    <UserCog className="w-4 h-4" />
                    Senarai Nama Penuh & Jawatan SIRMA 2026/2027
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {canEditRoster
                      ? 'Sebagai Super Admin, anda boleh menyunting nama penuh, jawatan dan kategori unit petugas secara terus di sini.'
                      : 'Senarai rasmi nama penuh dan jawatan ahli SIRMA (suntingan hanya dibenarkan untuk Super Admin).'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('carta')}
                  className="px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#431259] text-xs font-bold"
                >
                  Buka Carta Organisasi Bergambar →
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse min-w-[600px] text-xs">
                  <thead>
                    <tr className="bg-purple-50 text-[#431259] font-extrabold uppercase border-b border-purple-100">
                      <th className="py-2.5 px-3 w-12">Bil</th>
                      <th className="py-2.5 px-3">Nama Penuh</th>
                      <th className="py-2.5 px-3">Jawatan</th>
                      <th className="py-2.5 px-3">Kategori Petugas</th>
                      {canEditRoster && (
                        <th className="py-2.5 px-3 text-right">Tindakan</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.members.map((m, idx) => {
                      const isRowEditing = editingMemberId === m.id;
                      return (
                        <tr key={m.id} className="hover:bg-purple-50/30">
                          <td className="py-2.5 px-3 font-bold text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3">
                            {isRowEditing ? (
                              <div className="space-y-1">
                                <input
                                  type="text"
                                  value={editFullName}
                                  onChange={(e) =>
                                    setEditFullName(e.target.value)
                                  }
                                  placeholder="Nama penuh..."
                                  className="w-full px-2 py-1 rounded border border-purple-300 font-bold"
                                />
                                <input
                                  type="text"
                                  value={editShortName}
                                  onChange={(e) =>
                                    setEditShortName(e.target.value)
                                  }
                                  placeholder="Nama panggilan..."
                                  className="w-full px-2 py-1 rounded border border-slate-300 text-[11px]"
                                />
                              </div>
                            ) : (
                              <div className="font-bold text-slate-900">
                                {m.fullName}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            {isRowEditing ? (
                              <input
                                type="text"
                                value={editPosition}
                                onChange={(e) =>
                                  setEditPosition(e.target.value)
                                }
                                className="w-full px-2 py-1 rounded border border-purple-300"
                              />
                            ) : (
                              <span className="text-slate-700 font-medium">
                                {m.position}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            {isRowEditing ? (
                              <select
                                value={editPortalKey}
                                onChange={(e) =>
                                  setEditPortalKey(
                                    e.target.value as AccessPortalKey
                                  )
                                }
                                className="px-2 py-1 rounded border border-purple-300 bg-white"
                              >
                                {ACCESS_PORTALS.map((p) => (
                                  <option key={p.key} value={p.key}>
                                    {p.label}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px]">
                                {m.unit}
                              </span>
                            )}
                          </td>
                          {canEditRoster && (
                            <td className="py-2.5 px-3 text-right">
                              {isRowEditing ? (
                                <div className="inline-flex gap-1">
                                  <button
                                    type="button"
                                    onClick={() => saveEditMember(m)}
                                    className="px-2.5 py-1 rounded-lg bg-[#431259] text-white font-bold"
                                  >
                                    Simpan
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingMemberId(null)}
                                    className="px-2 py-1 rounded-lg border border-slate-300"
                                  >
                                    Batal
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => startEditMember(m)}
                                  className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-[#431259] font-bold inline-flex items-center gap-1"
                                >
                                  <Edit3 className="w-3 h-3" /> Sunting
                                </button>
                              )}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
