import { useEffect, useRef, useState } from 'react';
import { Download, Heart, Loader2, Mail, Volume2, X } from 'lucide-react';
import { ABDUL_PHOTO, CUSTOM_AUDIO_URL, FATIR_PHOTO } from '../config/media';
import { playCelebrationChime } from '../utils/audio';
import {
  downloadCertificatePdf,
  formatCertificateMoment,
} from '../utils/certificate';
import { PortraitFrame } from './PortraitFrame';

interface CelebrationModalProps {
  open: boolean;
  autoPlaySignal: number;
  decidedAtIso?: string;
  mailtoHref?: string;
  onClose: () => void;
}

export function CelebrationModal({
  open,
  autoPlaySignal,
  decidedAtIso,
  mailtoHref,
  onClose,
}: CelebrationModalProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioNotice, setAudioNotice] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const moment = decidedAtIso ? formatCertificateMoment(decidedAtIso) : null;

  const handleDownloadPdf = async () => {
    if (!decidedAtIso || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadCertificatePdf(decidedAtIso);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const playSound = async () => {
    setAudioNotice(false);
    if (CUSTOM_AUDIO_URL && audioRef.current) {
      try {
        audioRef.current.currentTime = 0;
        await audioRef.current.play();
        return;
      } catch {
        // Jika file audio gagal diputar, gunakan chime Web Audio API
      }
    }
    const ok = await playCelebrationChime();
    if (!ok) {
      setAudioNotice(true);
    }
  };

  useEffect(() => {
    if (!open || autoPlaySignal === 0) return;
    void playSound();
  }, [open, autoPlaySignal]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="animate-modal-fade fixed inset-0 z-[70] flex items-center justify-center bg-[#030510]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Tag <audio> siap diisi file rekaman suara "good luck, have fun" melalui CUSTOM_AUDIO_URL */}
      <audio
        ref={audioRef}
        src={CUSTOM_AUDIO_URL || undefined}
        preload="none"
      />

      <div className="animate-modal-rise glass-panel-luminous relative max-h-[92svh] w-full max-w-2xl overflow-y-auto rounded-[28px] p-6 sm:p-10">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup tampilan perayaan"
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center">
          <p className="text-xs tracking-wide text-emerald-300">
            Resmi Bersama · Abdul Kosim &amp; Muhammad Fatir
          </p>
          <h2
            id="celebration-title"
            className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl"
          >
            Terima Kasih, Muhammad Fatir
          </h2>
        </div>

        {/* Dua foto saling mendekat / bersandingan */}
        <div className="relative mx-auto mt-7 flex max-w-lg items-center justify-center">
          <div className="animate-meet-left relative z-10 w-[45%] sm:w-[44%]">
            <PortraitFrame
              photo={ABDUL_PHOTO}
              aspectClassName="aspect-[3/4]"
              className="emerald-border-glow shadow-2xl"
              priority
            />
            <p className="mt-2.5 text-center text-xs font-medium text-slate-200">
              Abdul Kosim
            </p>
            <p className="text-center text-[11px] text-slate-400">
              Engkos Jaya · Teknik Industri
            </p>
          </div>

          <div
            aria-hidden="true"
            className="animate-heart-soft relative z-20 -mx-4 mb-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-emerald-300/50 bg-gradient-to-br from-blue-600 via-purple-600 to-emerald-500 text-white shadow-[0_0_28px_rgba(52,211,153,0.55)] sm:-mx-5 sm:h-16 sm:w-16"
          >
            <Heart className="h-6 w-6 fill-current sm:h-7 sm:w-7" />
          </div>

          <div className="animate-meet-right relative z-10 w-[45%] sm:w-[44%]">
            <PortraitFrame
              photo={FATIR_PHOTO}
              aspectClassName="aspect-[3/4]"
              className="emerald-border-glow shadow-2xl"
              priority
            />
            <p className="mt-2.5 text-center text-xs font-medium text-slate-200">
              Muhammad Fatir
            </p>
            <p className="text-center text-[11px] text-slate-400">
              Manajemen
            </p>
          </div>
        </div>

        {/* Pesan ucapan semangat & selamat */}
        <blockquote className="mx-auto mt-7 max-w-xl text-center text-[15px] leading-relaxed text-slate-200 sm:text-base">
          “Terima kasih sudah menerima aku, Muhammad Fatir! Semangat terus ya,
          semoga kita selalu bersama, saling terbuka, dan wisuda bareng! — Dari
          Abdul Kosim (Engkos Jaya)”
        </blockquote>

        {moment && (
          <p className="mt-3 text-center text-xs tabular-nums text-emerald-300">
            {moment.weekday}, {moment.dateText} · {moment.timeText}
          </p>
        )}

        {audioNotice && (
          <p className="mt-3 text-center text-xs text-slate-400">
            Sentuh tombol Putar Suara di bawah untuk mendengar efek melodi.
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {decidedAtIso && (
            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              disabled={downloadingPdf}
              className="emerald-cta inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 py-2.5 text-sm font-semibold disabled:cursor-wait disabled:opacity-75"
            >
              {downloadingPdf ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Unduh Sertifikat PDF
            </button>
          )}
          {mailtoHref && (
            <a
              href={mailtoHref}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-emerald-300/40 bg-emerald-500/15 px-5 py-2.5 text-sm font-medium text-emerald-200 transition-colors hover:bg-emerald-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
            >
              <Mail className="h-4 w-4" />
              Kirim ke Email
            </a>
          )}
          <button
            type="button"
            onClick={() => void playSound()}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
          >
            <Volume2 className="h-4 w-4" />
            Putar Suara
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
