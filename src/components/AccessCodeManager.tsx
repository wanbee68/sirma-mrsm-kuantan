import React, { useState } from 'react';
import {
  KeyRound,
  RefreshCw,
  Copy,
  Check,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  RotateCcw,
  Share2,
  Save,
  ShieldPlus,
} from 'lucide-react';
import { AccessPortalKey, Member } from '../types';
import {
  ACCESS_PORTALS,
  generateRandomAccessCode,
  getPortalLabel,
} from '../utils/permissions';

interface AccessCodeManagerProps {
  members: Member[];
  portalAccessCodes: Record<AccessPortalKey, string>;
  currentUser: Member;
  onUpdatePortalCode: (portalKey: AccessPortalKey, newCode: string) => void;
  onAddMember: (member: Member) => void;
  onUpdateMember: (member: Member) => void;
  onResetDemoData: () => void;
}

export const AccessCodeManager: React.FC<AccessCodeManagerProps> = ({
  members,
  portalAccessCodes,
  currentUser,
  onUpdatePortalCode,
  onAddMember,
  onUpdateMember,
  onResetDemoData,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingPortal, setEditingPortal] = useState<AccessPortalKey | null>(
    null
  );
  const [customCodeInput, setCustomCodeInput] = useState('');
  const [shareCopied, setShareCopied] = useState(false);

  // Quick Add Guru Penasihat (SA)
  const [newAdvisorName, setNewAdvisorName] = useState('');
  const [newAdvisorPosition, setNewAdvisorPosition] = useState('PENASIHAT');
  const [newAdvisorSlot, setNewAdvisorSlot] = useState<number>(7);
  const [advisorFeedback, setAdvisorFeedback] = useState('');

  const advisors = members
    .filter((m) => m.portalKey === 'super_admin')
    .sort((a, b) => (a.advisorSlot ?? 99) - (b.advisorSlot ?? 99));
  const usedSlots = advisors.map((a) => a.advisorSlot).filter(Boolean) as number[];
  const availableSlots = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(
    (s) => !usedSlots.includes(s)
  );

  React.useEffect(() => {
    if (availableSlots.length > 0 && usedSlots.includes(newAdvisorSlot)) {
      setNewAdvisorSlot(availableSlots[0]);
    }
  }, [members.length]);

  const handleAddAdvisor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdvisorName.trim() || availableSlots.length === 0) return;
    const slot = usedSlots.includes(newAdvisorSlot)
      ? availableSlots[0]
      : newAdvisorSlot;
    const shortName = newAdvisorName.trim().split(' ').slice(0, 2).join(' ');
    onAddMember({
      id: `mem-sa-${Date.now()}`,
      fullName: newAdvisorName.trim().toUpperCase(),
      name: shortName,
      position: newAdvisorPosition.trim().toUpperCase() || `PENASIHAT ${slot}`,
      role: 'super_admin',
      portalKey: 'super_admin',
      unit: 'Penasihat',
      accessCode: generateRandomAccessCode('super_admin', `P${slot}`),
      active: true,
      rankOrder: slot,
      advisorSlot: slot,
    });
    setNewAdvisorName('');
    setNewAdvisorPosition('PENASIHAT');
    setAdvisorFeedback(
      `Penasihat ${slot} (${newAdvisorName.trim().toUpperCase()}) berjaya ditambah sebagai Super Admin!`
    );
    setTimeout(() => setAdvisorFeedback(''), 4000);
  };

  if (currentUser.role !== 'super_admin') {
    return (
      <div className="bg-red-50 border border-red-200 text-red-900 rounded-2xl p-6 text-sm font-semibold">
        Akses disekat. Maklumat kod akses khas hanya boleh dilihat dan diuruskan
        oleh Guru Penasihat (Super Admin).
      </div>
    );
  }

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyShareLink = () => {
    const url = window.location.href.split('?')[0].split('#')[0];
    const msg = `Pelantar Rasmi SIRMA MRSM Kuantan:\n${url}\n\nSila pilih kategori petugas anda dan masukkan kod akses khas yang diberikan oleh Guru Penasihat.`;
    navigator.clipboard?.writeText(msg);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#2C0A3B] to-[#561C6D] text-white rounded-2xl p-5 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" /> Kawalan Sulit Eksklusif Super Admin
          </div>
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <KeyRound className="w-6 h-6 text-amber-300" />
            Pengurusan Kod Akses Khas SIRMA (7 Kategori Petugas)
          </h2>
          <p className="text-xs text-purple-200">
            Semua kod akses khas hanya dipaparkan di bahagian ini dan disorokkan sepenuhnya daripada ruang awam.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#2C0A3B] text-xs font-extrabold flex items-center gap-1.5 shadow"
          >
            {shareCopied ? (
              <>
                <Check className="w-4 h-4" /> Pautan Kongsi Disalin!
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" /> Kongsi Pautan Pelantar SIRMA
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  'Set semula semua data pelantar kepada data asal? Semua perubahan akan ditetapkan semula.'
                )
              ) {
                onResetDemoData();
              }
            }}
            className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4 text-amber-300" />
            Set Semula Data
          </button>
        </div>
      </div>

      {/* SECTION 0: TAMBAH GURU PENASIHAT (SUPER ADMIN) */}
      <div className="bg-white rounded-2xl border-2 border-amber-300 shadow-sm overflow-hidden">
        <div className="bg-amber-50 px-5 py-3.5 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#431259] flex items-center gap-1.5">
              <ShieldPlus className="w-4 h-4 text-amber-700" />
              Pengurusan Guru Penasihat / Super Admin
            </h3>
            <p className="text-[11px] text-slate-600">
              Senarai Guru Penasihat SIRMA berstatus Super Admin. Anda boleh menambah Guru Penasihat baharu di sini.
            </p>
          </div>
          <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#431259] text-amber-300">
            {advisors.length} Guru Penasihat
          </span>
        </div>

        <div className="p-4 space-y-3">
          {advisorFeedback && (
            <div className="text-xs font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              {advisorFeedback}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {advisors.map((adv, idx) => (
              <div
                key={adv.id}
                className="rounded-xl border border-purple-200 bg-purple-50/40 px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-extrabold uppercase text-[#431259] truncate">
                    Penasihat {adv.advisorSlot || idx + 1} • {adv.position}
                  </div>
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {adv.fullName}
                  </div>
                </div>
                <code className="text-[10px] font-mono font-bold bg-white border border-purple-200 text-[#431259] px-2 py-0.5 rounded shrink-0">
                  {adv.accessCode}
                </code>
              </div>
            ))}
          </div>

          {availableSlots.length > 0 && (
            <form
              onSubmit={handleAddAdvisor}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1"
            >
              <select
                value={newAdvisorSlot}
                onChange={(e) => setNewAdvisorSlot(Number(e.target.value))}
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-purple-300 bg-purple-50 text-xs font-bold text-[#431259]"
              >
                {availableSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    Penasihat {slot}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={newAdvisorName}
                onChange={(e) => setNewAdvisorName(e.target.value)}
                placeholder="Nama penuh Guru Penasihat baharu..."
                className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold uppercase outline-none focus:border-[#431259]"
              />
              <input
                type="text"
                value={newAdvisorPosition}
                onChange={(e) => setNewAdvisorPosition(e.target.value)}
                placeholder="Jawatan (cth: PENASIHAT FOTOGRAFI)"
                className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold uppercase outline-none focus:border-[#431259]"
              />
              <button
                type="submit"
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold flex items-center justify-center gap-1"
              >
                <ShieldPlus className="w-4 h-4 text-amber-300" />
                Tambah SA
              </button>
            </form>
          )}
        </div>
      </div>

      {/* SECTION 1: 7 KOD AKSES KHAS MENGIKUT PILIHAN PETUGAS */}
      <div className="bg-white rounded-2xl border-2 border-[#431259]/20 shadow-sm overflow-hidden">
        <div className="bg-purple-50 px-5 py-3.5 border-b border-purple-100">
          <h3 className="text-sm font-extrabold text-[#431259]">
            Kod Akses Khas Mengikut 7 Kategori Petugas
          </h3>
          <p className="text-[11px] text-slate-600">
            Edarkan kod akses khas berikut hanya kepada petugas kategori masing-masing.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {ACCESS_PORTALS.map((portal) => {
            const currentCode = portalAccessCodes[portal.key];
            const isEditing = editingPortal === portal.key;
            const countInPortal = members.filter(
              (m) => m.active && m.portalKey === portal.key
            ).length;

            return (
              <div
                key={portal.key}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-purple-50/30"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-900">
                      {portal.label}
                    </span>
                    <span className="text-[10px] font-bold bg-purple-100 text-[#431259] px-2 py-0.5 rounded-full">
                      {countInPortal} petugas
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {portal.shortDesc}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isEditing ? (
                    <>
                      <input
                        type="text"
                        value={customCodeInput}
                        onChange={(e) =>
                          setCustomCodeInput(e.target.value.toUpperCase())
                        }
                        className="px-3 py-1.5 rounded-lg border border-purple-400 font-mono text-xs font-bold uppercase w-44"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!customCodeInput.trim()) return;
                          onUpdatePortalCode(
                            portal.key,
                            customCodeInput.trim().toUpperCase()
                          );
                          setEditingPortal(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#431259] text-white text-xs font-bold flex items-center gap-1"
                      >
                        <Save className="w-3.5 h-3.5" /> Simpan
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPortal(null)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <>
                      <code className="font-mono font-extrabold text-sm text-[#431259] bg-purple-100 border border-purple-200 px-3 py-1.5 rounded-xl">
                        {currentCode}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(portal.key, currentCode)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1"
                      >
                        {copiedId === portal.key ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />{' '}
                            Disalin
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Salin
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPortal(portal.key);
                          setCustomCodeInput(currentCode);
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#431259] text-xs font-bold"
                      >
                        Ubah Manual
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdatePortalCode(
                            portal.key,
                            generateRandomAccessCode(portal.key)
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#431259] hover:bg-[#2C0A3B] text-white text-xs font-bold flex items-center gap-1"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-amber-300" />{' '}
                        Jana Baharu
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: INDIVIDUAL MEMBER CODES & ACTIVE STATUS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h3 className="text-sm font-extrabold text-slate-900">
            Kawalan Status & Kod Akses Individu Ahli ({members.length})
          </h3>
          <p className="text-[11px] text-slate-500">
            Setiap ahli boleh log masuk menggunakan Kod Akses Khas kategori unit masing-masing atau kod individu di bawah.
          </p>
        </div>

        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="bg-slate-50 text-slate-600 text-xs font-extrabold uppercase border-b border-slate-200">
              <th className="py-3 px-4">Nama Penuh & Jawatan</th>
              <th className="py-3 px-4">Kategori Petugas</th>
              <th className="py-3 px-4">Kod Individu</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Tindakan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {members.map((m) => (
              <tr
                key={m.id}
                className={
                  !m.active
                    ? 'bg-slate-50 opacity-60'
                    : 'hover:bg-purple-50/30'
                }
              >
                <td className="py-3 px-4">
                  <div className="font-extrabold text-slate-900">
                    {m.fullName}
                  </div>
                  <div className="text-[11px] text-slate-500">{m.position}</div>
                </td>
                <td className="py-3 px-4">
                  <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-[#431259] border border-purple-200">
                    {getPortalLabel(m.portalKey)}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <code className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                    {m.accessCode}
                  </code>
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      m.active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {m.active ? 'Aktif' : 'Disekat'}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(m.id, m.accessCode)}
                      className="px-2 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold"
                    >
                      {copiedId === m.id ? 'Disalin' : 'Salin'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateMember({
                          ...m,
                          accessCode: generateRandomAccessCode(
                            m.portalKey,
                            m.name
                          ),
                        })
                      }
                      className="px-2 py-1 rounded-lg bg-[#431259] text-white font-bold"
                    >
                      Jana
                    </button>
                    {m.id !== currentUser.id && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMember({ ...m, active: !m.active })
                        }
                        title={
                          m.active ? 'Nyahaktifkan akses' : 'Aktifkan akses'
                        }
                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-600"
                      >
                        {m.active ? (
                          <ToggleRight className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <ToggleLeft className="w-5 h-5 text-slate-400" />
                        )}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
