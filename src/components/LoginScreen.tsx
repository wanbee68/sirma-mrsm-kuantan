import React, { useMemo, useState } from 'react';
import {
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  UserCheck,
  Users,
  Download,
  CheckCircle2,
} from 'lucide-react';
import { AccessPortalKey, Member } from '../types';
import { ACCESS_PORTALS } from '../utils/permissions';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { PwaInstallModal } from './PwaInstallModal';

interface LoginScreenProps {
  members: Member[];
  portalAccessCodes: Record<AccessPortalKey, string>;
  onLogin: (member: Member) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  members,
  portalAccessCodes,
  onLogin,
}) => {
  const [selectedPortal, setSelectedPortal] =
    useState<AccessPortalKey>('super_admin');
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState('');

  const {
    isInstalled,
    isIos,
    showGuideModal,
    setShowGuideModal,
    triggerInstall,
  } = usePwaInstall();

  const portalMembers = useMemo(
    () =>
      members
        .filter((m) => m.active && m.portalKey === selectedPortal)
        .sort((a, b) => (a.rankOrder ?? 99) - (b.rankOrder ?? 99)),
    [members, selectedPortal]
  );

  React.useEffect(() => {
    if (portalMembers.length > 0) {
      setSelectedMemberId(portalMembers[0].id);
    } else {
      setSelectedMemberId('');
    }
    setError('');
  }, [selectedPortal, portalMembers]);

  const activePortalMeta = ACCESS_PORTALS.find(
    (p) => p.key === selectedPortal
  )!;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError('Sila masukkan kod akses anda.');
      return;
    }

    const chosenMember =
      portalMembers.find((m) => m.id === selectedMemberId) || portalMembers[0];

    if (!chosenMember) {
      setError(
        'Tiada petugas aktif berdaftar bagi kategori ini. Sila hubungi Super Admin.'
      );
      return;
    }

    const portalMasterCode = (
      portalAccessCodes[selectedPortal] || ''
    ).toUpperCase();
    const memberPersonalCode = (chosenMember.accessCode || '').toUpperCase();

    if (trimmed === portalMasterCode || trimmed === memberPersonalCode) {
      setError('');
      onLogin(chosenMember);
      return;
    }

    setError(
      `Kod akses tidak sah untuk kategori ${activePortalMeta.label}. Sila semak dengan Guru Penasihat (Super Admin).`
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#2C0A3B] via-[#431259] to-[#1D0829] text-white">
      {/* Top full-width institutional banner */}
      <header className="w-full border-b border-amber-400/25 bg-black/20 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-5 flex flex-col items-center text-center gap-1.5">
          <div className="flex items-center gap-3">
            <img
              src="./logo-mrsm.webp"
              alt="Logo MRSM"
              className="h-14 w-auto drop-shadow-lg"
            />
            <div className="text-left">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                SIRMA
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-amber-300">
                Jawatankuasa Penerbitan Majalah Sintesis
              </p>
            </div>
          </div>
          <p className="text-xs sm:text-sm tracking-widest uppercase text-purple-100 font-bold">
            Maktab Rendah Sains MARA Kuantan
          </p>
        </div>
      </header>

      {/* Clean streamlined login card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-purple-200/40">
          <div className="bg-gradient-to-r from-[#431259] to-[#6B2A85] px-6 py-6 text-white text-center">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Selamat Datang ke Pelantar SIRMA
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Dropdown 1: Petugas / Kategori */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                Petugas / Kategori
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={selectedPortal}
                  onChange={(e) => {
                    setSelectedPortal(e.target.value as AccessPortalKey);
                    setCode('');
                    setError('');
                  }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:border-[#431259] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-bold bg-white text-slate-800"
                >
                  {ACCESS_PORTALS.map((portal) => (
                    <option key={portal.key} value={portal.key}>
                      {portal.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dropdown 2: Nama Petugas (muncul mengikut pilihan Petugas / Kategori) */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                Nama Petugas
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={selectedMemberId}
                  onChange={(e) => {
                    setSelectedMemberId(e.target.value);
                    setError('');
                  }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:border-[#431259] focus:ring-2 focus:ring-purple-200 outline-none text-xs sm:text-sm font-semibold bg-white text-slate-800"
                >
                  {portalMembers.length === 0 ? (
                    <option value="">Tiada petugas berdaftar</option>
                  ) : (
                    portalMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName} — {m.position}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            {/* Input 3: Kod Akses */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                Kod Akses
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showCode ? 'text' : 'password'}
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError('');
                  }}
                  placeholder="Masukkan kod akses..."
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-300 focus:border-[#431259] focus:ring-2 focus:ring-purple-200 outline-none font-mono text-sm uppercase tracking-wider"
                  autoComplete="off"
                />
                <button
                  type="button"
                  onClick={() => setShowCode((v) => !v)}
                  aria-label={showCode ? 'Sembunyikan kod' : 'Papar kod'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#431259]"
                >
                  {showCode ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {error && (
                <p className="mt-2 text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
            </div>

            {/* Butang Masuk Pelantar SIRMA */}
            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors mt-2"
            >
              Masuk Pelantar SIRMA
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Butang Pemasangan PWA — sentiasa dipaparkan sebelum log masuk */}
            <div className="pt-3 border-t border-slate-100">
              {isInstalled ? (
                <div className="w-full py-2.5 px-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Aplikasi SIRMA (PWA) Sudah Dipasang pada Peranti Ini
                </div>
              ) : (
                <button
                  type="button"
                  onClick={triggerInstall}
                  className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#2C0A3B] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Pasang Aplikasi SIRMA (PWA)
                </button>
              )}
              {!isInstalled && (
                <p className="text-[11px] text-center text-slate-500 mt-1.5">
                  Pasang terus ke skrin utama telefon, tablet atau komputer sebelum log masuk.
                </p>
              )}
            </div>
          </form>
        </div>
      </main>

      <PwaInstallModal
        open={showGuideModal}
        isIos={isIos}
        onClose={() => setShowGuideModal(false)}
      />

      <footer className="py-4 px-4 text-center text-xs text-purple-200/80 border-t border-white/10">
        Pelantar ini dibangunkan oleh Cikgu Wan Bee © 2027
      </footer>
    </div>
  );
};
