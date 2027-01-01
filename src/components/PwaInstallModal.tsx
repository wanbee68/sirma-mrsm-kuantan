import React from 'react';
import { X, Smartphone, Monitor, Share, MoreVertical } from 'lucide-react';

interface PwaInstallModalProps {
  open: boolean;
  isIos: boolean;
  onClose: () => void;
}

export const PwaInstallModal: React.FC<PwaInstallModalProps> = ({
  open,
  isIos,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white text-slate-900 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-purple-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#431259] to-[#6B2A85] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-amber-300" />
            <h3 className="font-extrabold text-sm sm:text-base">
              Cara Pasang Aplikasi SIRMA (PWA)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="p-1 rounded-lg hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs text-slate-700">
          <p className="text-slate-600 leading-relaxed">
            Pasang <strong>SIRMA MRSM Kuantan</strong> terus ke skrin utama
            peranti anda supaya lebih pantas dibuka seperti aplikasi mudah alih:
          </p>

          {/* iPhone / iPad Safari */}
          <div
            className={`rounded-xl border p-3.5 space-y-1.5 ${
              isIos
                ? 'border-[#431259] bg-purple-50/70 ring-1 ring-purple-300'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            <div className="font-extrabold text-[#431259] flex items-center gap-1.5">
              <Share className="w-4 h-4" />
              iPhone / iPad (Safari)
            </div>
            <ol className="list-decimal pl-4 space-y-1">
              <li>
                Tekan ikon <strong>Kongsi / Share (↑)</strong> di bahagian bawah
                pelayar Safari.
              </li>
              <li>
                Tatal ke bawah dan pilih <strong>Add to Home Screen</strong>.
              </li>
              <li>
                Tekan <strong>Add</strong> di penjuru kanan atas.
              </li>
            </ol>
          </div>

          {/* Android Chrome */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
            <div className="font-extrabold text-[#431259] flex items-center gap-1.5">
              <MoreVertical className="w-4 h-4" />
              Android (Google Chrome / Edge)
            </div>
            <ol className="list-decimal pl-4 space-y-1">
              <li>
                Tekan menu tiga titik (<strong>⋮</strong>) di penjuru kanan atas
                pelayar.
              </li>
              <li>
                Pilih <strong>Install app</strong> atau{' '}
                <strong>Add to Home screen</strong>.
              </li>
              <li>
                Tekan <strong>Install</strong> untuk menambah ikon SIRMA.
              </li>
            </ol>
          </div>

          {/* Desktop Chrome / Edge */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
            <div className="font-extrabold text-[#431259] flex items-center gap-1.5">
              <Monitor className="w-4 h-4" />
              Komputer / Laptop (Chrome / Edge)
            </div>
            <p>
              Klik ikon <strong>Pasang / Install (⊕ / komputer)</strong> di
              hujung kanan bar alamat pelayar, atau melalui menu pelayar →{' '}
              <strong>Cast, save, and share → Install page as app</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#431259] hover:bg-[#2C0A3B] text-white font-bold text-xs"
          >
            Faham, Tutup Panduan
          </button>
        </div>
      </div>
    </div>
  );
};
