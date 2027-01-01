import React, { useState } from 'react';
import {
  Menu,
  X,
  Building2,
  Network,
  ClipboardList,
  UserCheck,
  FileText,
  Archive,
  Newspaper,
  StickyNote,
  KeyRound,
  LogOut,
  ShieldCheck,
  Cloud,
  RefreshCw,
  Share2,
  Smartphone,
  Check,
} from 'lucide-react';
import { Member, NavSection } from '../types';
import {
  getRoleBadgeColor,
  getPortalLabel,
  canManageAccessCodes,
} from '../utils/permissions';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { PwaInstallModal } from './PwaInstallModal';

interface LayoutProps {
  currentUser: Member;
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onLogout: () => void;
  myActiveTaskCount: number;
  pendingVerifyCount: number;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'offline';
  onManualSync: () => void;
  children: React.ReactNode;
}

interface NavItemDef {
  id: NavSection;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  group: 'Organisasi' | 'Tugasan & Kalendar' | 'Dokumentasi & Media' | 'Kawalan Super Admin';
  superAdminOnly?: boolean;
  badge?: number;
}

export const Layout: React.FC<LayoutProps> = ({
  currentUser,
  activeSection,
  onSelectSection,
  onLogout,
  myActiveTaskCount,
  pendingVerifyCount,
  syncStatus,
  onManualSync,
  children,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const {
    isInstalled,
    isIos,
    showGuideModal,
    setShowGuideModal,
    triggerInstall,
  } = usePwaInstall();

  const handleSharePlatform = async () => {
    const url = window.location.href.split('?')[0].split('#')[0];
    const shareData = {
      title: 'SIRMA — MRSM Kuantan',
      text: 'Pelantar Rasmi Jawatankuasa Penerbitan Majalah Sintesis (SIRMA), MRSM Kuantan.',
      url,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // fallback to clipboard
      }
    }
    navigator.clipboard?.writeText(url);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  const navItems: NavItemDef[] = [
    {
      id: 'organisasi',
      label: 'Maklumat Organisasi',
      subtitle: 'Profil SIRMA, visi, misi & peranan',
      icon: <Building2 className="w-5 h-5" />,
      group: 'Organisasi',
    },
    {
      id: 'carta',
      label: 'Carta Organisasi',
      subtitle: 'Struktur ahli & klik lihat tugasan',
      icon: <Network className="w-5 h-5" />,
      group: 'Organisasi',
    },
    {
      id: 'senarai_tugas',
      label: 'Senarai Tugas',
      subtitle: 'Kalendar 2027, senarai nama & pemberat',
      icon: <ClipboardList className="w-5 h-5" />,
      group: 'Tugasan & Kalendar',
    },
    {
      id: 'tugasan_saya',
      label: 'Tugasan Saya',
      subtitle: 'Status tugas peribadi & catatan masalah',
      icon: <UserCheck className="w-5 h-5" />,
      group: 'Tugasan & Kalendar',
      badge: myActiveTaskCount,
    },
    {
      id: 'memo',
      label: 'Memo',
      subtitle: 'Penjana Memo BKP SIRMA PDF & Minit',
      icon: <FileText className="w-5 h-5" />,
      group: 'Dokumentasi & Media',
    },
    {
      id: 'arkib',
      label: 'Arkib',
      subtitle: 'Arkib Aktiviti SIRMA & muat turun PDF',
      icon: <Archive className="w-5 h-5" />,
      group: 'Dokumentasi & Media',
      badge: currentUser.role === 'super_admin' ? pendingVerifyCount : undefined,
    },
    {
      id: 'peristiwa',
      label: 'Peristiwa Sana Sini',
      subtitle: 'Liputan acara & bahan Majalah Sintesis',
      icon: <Newspaper className="w-5 h-5" />,
      group: 'Dokumentasi & Media',
    },
    {
      id: 'catatan',
      label: 'Ruang Catatan',
      subtitle: 'Catatan umum, peringatan & isu teknikal',
      icon: <StickyNote className="w-5 h-5" />,
      group: 'Dokumentasi & Media',
    },
    {
      id: 'kod_akses',
      label: 'Pengurusan Kod Akses',
      subtitle: 'Jana & kawal kod masuk semua ahli',
      icon: <KeyRound className="w-5 h-5" />,
      group: 'Kawalan Super Admin',
      superAdminOnly: true,
    },
  ];

  const groups: NavItemDef['group'][] = [
    'Organisasi',
    'Tugasan & Kalendar',
    'Dokumentasi & Media',
    'Kawalan Super Admin',
  ];

  const handleNavClick = (id: NavSection) => {
    onSelectSection(id);
    setDrawerOpen(false);
  };

  const currentNavLabel =
    navItems.find((n) => n.id === activeSection)?.label || 'SIRMA';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-slate-900">
      {/* FULL-WIDTH MAJESTIC TOP HEADER */}
      <header className="no-print sticky top-0 z-30 w-full bg-gradient-to-r from-[#2C0A3B] via-[#431259] to-[#5E1E78] text-white shadow-lg border-b-4 border-[#F2C12E]">
        <div className="w-full px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2">
          {/* Top-Left Hamburger Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka Menu Navigasi SIRMA"
              className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 border border-white/20 text-white transition-all flex items-center gap-2"
            >
              <Menu className="w-6 h-6" />
              <span className="hidden md:inline text-xs font-semibold tracking-wide uppercase">
                Menu
              </span>
            </button>
          </div>

          {/* Center Full-Space Large Title + School Name Underneath */}
          <div className="flex-1 flex flex-col items-center justify-center text-center min-w-0 px-2">
            <div className="flex items-center justify-center gap-2.5 sm:gap-3.5">
              <img
                src="./logo-mrsm.webp"
                alt="Logo MRSM"
                className="h-9 sm:h-12 w-auto drop-shadow-md shrink-0"
              />
              <div className="min-w-0">
                <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-none text-white drop-shadow-sm">
                  SIRMA{' '}
                  <span className="hidden lg:inline text-amber-300 font-bold text-xl md:text-2xl">
                    — Jawatankuasa Penerbitan Majalah Sintesis
                  </span>
                </h1>
                <p className="lg:hidden text-[10px] sm:text-xs font-semibold text-amber-300 leading-tight mt-0.5">
                  Jawatankuasa Penerbitan Majalah Sintesis
                </p>
                <p className="text-[11px] sm:text-sm md:text-base font-bold tracking-wide sm:tracking-wider uppercase text-purple-100 mt-0.5 leading-tight">
                  Maktab Rendah Sains MARA Kuantan
                </p>
              </div>
            </div>
          </div>

          {/* Top-Right Active User Badge & Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSharePlatform}
              title="Kongsi pautan pelantar dengan ahli SIRMA"
              className="p-2 rounded-xl bg-white/10 hover:bg-amber-400 hover:text-[#2C0A3B] border border-white/20 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              {copiedShare ? (
                <Check className="w-4 h-4 text-emerald-300" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
              <span className="hidden xl:inline">
                {copiedShare ? 'Disalin' : 'Kongsi'}
              </span>
            </button>
            {!isInstalled && (
              <button
                type="button"
                onClick={triggerInstall}
                title="Pasang aplikasi PWA SIRMA"
                className="p-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#2C0A3B] text-xs font-extrabold flex items-center gap-1 shadow"
              >
                <Smartphone className="w-4 h-4" />
                <span className="hidden lg:inline">Pasang PWA</span>
              </button>
            )}
            <div className="hidden md:flex flex-col items-end text-right">
              <span className="text-xs font-bold text-white leading-tight max-w-[160px] truncate">
                {currentUser.name}
              </span>
              <span className="text-[10px] text-amber-300 font-medium leading-tight">
                {getPortalLabel(currentUser.portalKey)}
              </span>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Log Keluar / Tukar Kod Akses"
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-white/10 hover:bg-red-500/80 border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden xl:inline">Keluar</span>
            </button>
          </div>
        </div>

        {/* Sub-bar showing active section + sync status */}
        <div className="bg-black/20 border-t border-white/10 px-3 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-purple-100">
            <span className="text-amber-300 font-semibold">Bahagian Aktif:</span>
            <span className="font-bold text-white">{currentNavLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onManualSync}
              title="Segerak data terkini bersama ahli SIRMA lain"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-bold text-purple-100 border border-white/15"
            >
              {syncStatus === 'syncing' ? (
                <RefreshCw className="w-3 h-3 animate-spin text-amber-300" />
              ) : (
                <Cloud className="w-3 h-3 text-emerald-300" />
              )}
              <span>
                {syncStatus === 'syncing'
                  ? 'Menyegerak...'
                  : syncStatus === 'synced'
                  ? 'Kongsi Awan Aktif'
                  : 'Mod Tempatan'}
              </span>
            </button>
            <span
              className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${getRoleBadgeColor(
                currentUser.role
              )}`}
            >
              {currentUser.role === 'super_admin' && (
                <ShieldCheck className="w-3 h-3" />
              )}
              {currentUser.fullName}
            </span>
          </div>
        </div>
      </header>

      {/* HAMBURGER SLIDE-OVER NAVIGATION DRAWER (LEFT SIDE) */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Drawer panel */}
          <aside className="relative z-10 w-80 max-w-[86vw] bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            {/* Drawer Header */}
            <div className="bg-gradient-to-br from-[#2C0A3B] to-[#5E1E78] p-4 text-white flex items-center justify-between border-b-2 border-[#F2C12E]">
              <div className="flex items-center gap-3">
                <img
                  src="./logo-mrsm.webp"
                  alt="Logo MRSM"
                  className="h-10 w-auto"
                />
                <div>
                  <div className="font-extrabold text-lg leading-tight">SIRMA</div>
                  <div className="text-[11px] text-amber-300 font-medium">
                    MRSM Kuantan • Edisi 2027
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white"
                aria-label="Tutup Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User summary inside drawer */}
            <div className="px-4 py-3 bg-purple-50 border-b border-purple-100">
              <div className="text-xs font-bold text-[#431259]">
                {currentUser.fullName}
              </div>
              <div className="text-[11px] text-slate-600">
                {currentUser.position}
              </div>
              <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#431259] text-amber-300">
                {getPortalLabel(currentUser.portalKey)}
              </div>
            </div>

            {/* Organized Menu List */}
            <nav className="flex-1 overflow-y-auto p-3 space-y-4">
              {groups.map((group) => {
                const items = navItems.filter((item) => {
                  if (item.group !== group) return false;
                  if (item.superAdminOnly && !canManageAccessCodes(currentUser)) {
                    return false;
                  }
                  return true;
                });
                if (items.length === 0) return null;

                return (
                  <div key={group}>
                    <div className="px-2.5 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      {group}
                    </div>
                    <div className="space-y-1">
                      {items.map((item) => {
                        const isActive = activeSection === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleNavClick(item.id)}
                            className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-left transition-all ${
                              isActive
                                ? 'bg-[#431259] text-white shadow-md'
                                : 'text-slate-700 hover:bg-purple-50 hover:text-[#431259]'
                            }`}
                          >
                            <div
                              className={`shrink-0 ${
                                isActive ? 'text-amber-300' : 'text-[#431259]'
                              }`}
                            >
                              {item.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-bold leading-tight truncate">
                                {item.label}
                              </div>
                              <div
                                className={`text-[11px] truncate mt-0.5 ${
                                  isActive ? 'text-purple-200' : 'text-slate-500'
                                }`}
                              >
                                {item.subtitle}
                              </div>
                            </div>
                            {item.badge !== undefined && item.badge > 0 && (
                              <span
                                className={`shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                  isActive
                                    ? 'bg-amber-400 text-[#2C0A3B]'
                                    : 'bg-purple-100 text-[#431259]'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </nav>

            {/* Drawer Footer */}
            <div className="p-3 border-t border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={onLogout}
                className="w-full py-2.5 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Log Keluar / Tukar Pengguna
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 py-5 sm:py-6">
        {children}
      </main>

      <PwaInstallModal
        open={showGuideModal}
        isIos={isIos}
        onClose={() => setShowGuideModal(false)}
      />

      {/* PERSISTENT FOOTER */}
      <footer className="no-print w-full bg-[#2C0A3B] text-purple-200 py-4 px-4 border-t-2 border-[#F2C12E]/60 mt-8">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <div className="font-semibold text-white">
            SIRMA — Jawatankuasa Penerbitan Majalah Sintesis • Maktab Rendah Sains MARA Kuantan
          </div>
          <div className="text-amber-300 font-semibold">
            Pelantar ini dibangunkan oleh Cikgu Wan Bee © 2027
          </div>
        </div>
      </footer>
    </div>
  );
};
