import { useState } from 'react';
import { Check, Download, Loader2 } from 'lucide-react';
import { ABDUL_PHOTO, FATIR_PHOTO } from '../config/media';
import {
  downloadCertificatePdf,
  formatCertificateMoment,
} from '../utils/certificate';
import { PortraitFrame } from './PortraitFrame';

interface CertificateCardProps {
  decidedAtIso: string;
}

function FriendsEmblemIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="h-5 w-5 text-white"
    >
      <circle cx="17.5" cy="17" r="4.2" fill="currentColor" />
      <circle cx="30.5" cy="17" r="4.2" fill="currentColor" />
      <path
        d="M9.5 34c.8-7 3.8-10.5 8-10.5 2.7 0 4.8 1.5 6.5 4.2"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M38.5 34c-.8-7-3.8-10.5-8-10.5-2.7 0-4.8 1.5-6.5 4.2"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M14 25.5c5.8-3.8 14.2-3.8 20.5 0"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CertificateCard({ decidedAtIso }: CertificateCardProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const moment = formatCertificateMoment(decidedAtIso);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    setErrorMsg('');
    try {
      await downloadCertificatePdf(decidedAtIso);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 3200);
    } catch {
      setErrorMsg('Maaf, PDF gagal dibuat. Silakan coba klik ulang tombol unduh.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="mx-auto mt-6 max-w-xl rounded-2xl border border-emerald-400/35 bg-gradient-to-br from-[#0b1332]/90 via-[#171133]/85 to-[#072122]/90 p-5 text-center shadow-[0_18px_50px_-24px_rgba(16,185,129,0.35)] sm:p-6">
      <h3 className="font-display text-xl font-semibold text-white sm:text-2xl">
        Abdul Kosim &amp; Muhammad Fatir
      </h3>
      <p className="mt-1 text-xs text-slate-300">
        Engkos Jaya (Industrial Engineering) · Management
      </p>

      {/* Side-by-side portraits with friendly shoulder-to-shoulder emblem (no heart) */}
      <div className="mx-auto mt-4 flex max-w-[260px] items-center justify-center">
        <div className="w-[42%]">
          <PortraitFrame photo={ABDUL_PHOTO} aspectClassName="aspect-[3/4]" />
        </div>
        <div
          aria-hidden="true"
          className="relative z-10 -mx-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-300/60 bg-gradient-to-br from-blue-600 via-purple-600 to-emerald-500 shadow-lg"
        >
          <FriendsEmblemIcon />
        </div>
        <div className="w-[42%]">
          <PortraitFrame photo={FATIR_PHOTO} aspectClassName="aspect-[3/4]" />
        </div>
      </div>

      {/* English timestamp strip: Day, Date, Time */}
      <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-white/10 bg-[#050814]/65 p-3.5 text-center">
        <div>
          <p className="text-[10px] font-medium tracking-wide text-emerald-300">
            Day
          </p>
          <p className="mt-0.5 text-xs font-semibold text-white sm:text-sm">
            {moment.weekday}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-medium tracking-wide text-blue-300">
            Date
          </p>
          <p className="mt-0.5 text-xs font-semibold text-white sm:text-sm">
            {moment.dateText}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-medium tracking-wide text-purple-300">
            Time
          </p>
          <p className="mt-0.5 text-xs font-semibold tabular-nums text-white sm:text-sm">
            {moment.timeText}
          </p>
        </div>
      </div>

      <p className="mx-auto mt-4 max-w-md font-display text-xs italic leading-relaxed text-slate-300 sm:text-[13px]">
        “Walking side by side with trust, honesty, and respect—supporting each
        other until graduation day and every chapter ahead.”
      </p>

      {/* Kolom Unduh PDF */}
      <div className="mt-5">
        <button
          type="button"
          onClick={() => void handleDownload()}
          disabled={downloading}
          className="emerald-cta inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 py-2.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-75"
        >
          {downloading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Menyiapkan File PDF...
            </>
          ) : downloaded ? (
            <>
              <Check className="h-4 w-4" />
              File PDF Berhasil Diunduh
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Unduh Sertifikat (PDF)
            </>
          )}
        </button>
        {errorMsg && (
          <p className="mt-2 text-xs text-rose-300" role="alert">
            {errorMsg}
          </p>
        )}
        <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
          Soalnya mau diprint di tembok buat kita pajang.
        </p>
      </div>
    </div>
  );
}
