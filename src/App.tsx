/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import {
  ArrowDown,
  Check,
  Copy,
  GraduationCap,
  Heart,
  Home,
  Mail,
  MessageCircleHeart,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CelebrationModal } from './components/CelebrationModal';
import { CertificateCard } from './components/CertificateCard';
import { HeartCanvas } from './components/HeartCanvas';
import { LiveClock } from './components/LiveClock';
import { PortraitFrame } from './components/PortraitFrame';
import { FATIR_PHOTO, OWNER_EMAIL, STORAGE_KEY } from './config/media';
import {
  type AnswerChoice,
  buildAnswerEmail,
  formatIndonesianDateTime,
} from './utils/email';

interface SavedDecision {
  answer: AnswerChoice;
  decidedAt: string;
}

function readSavedDecision(): SavedDecision | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedDecision>;
    if (parsed.answer === 'yes' || parsed.answer === 'no') {
      return {
        answer: parsed.answer,
        decidedAt:
          typeof parsed.decidedAt === 'string'
            ? parsed.decidedAt
            : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function persistDecision(decision: SavedDecision): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decision));
  } catch {
    // Jika storage diblokir browser, state lokal tetap menyimpan pilihan di sesi ini.
  }
}

const VISION_ITEMS = [
  {
    number: '01',
    icon: Sparkles,
    title: 'Satu Orang untuk Jangka Panjang',
    description:
      'Membangun hubungan jangka panjang yang tenang, serius, dan cukup satu orang saja tanpa ganti-ganti.',
    accent: 'text-blue-300 border-blue-400/25 bg-blue-500/10',
  },
  {
    number: '02',
    icon: GraduationCap,
    title: 'Berjuang & Wisuda Bareng',
    description:
      'Saling menemani, mendukung, dan berjuang bersama sampai kita wisuda bareng—kamu di Manajemen, aku di Teknik Industri.',
    accent: 'text-purple-300 border-purple-400/25 bg-purple-500/10',
  },
  {
    number: '03',
    icon: Home,
    title: 'Menjalani Hidup Bersama',
    description:
      'Menjalani hidup bersama (living together) dengan penuh rasa aman dan saling percaya.',
    accent: 'text-emerald-300 border-emerald-400/25 bg-emerald-500/10',
  },
];

const COMMITMENT_ITEMS = [
  {
    number: '01',
    title: 'Kesetiaan Harga Mati',
    description:
      'Tidak ada orang ketiga atau perselingkuhan. Jika sampai selingkuh, tidak ada kesempatan kedua.',
    glow: 'from-blue-500/25 via-transparent to-transparent',
  },
  {
    number: '02',
    title: 'Saling Terbuka & Jujur',
    description:
      'Kalau ada salah, ada yang nggak nyaman, atau ada masalah apa pun, ngomong aja langsung ya, sayang. Kita saling terbuka aja biar nggak ada yang dipendam.',
    glow: 'from-purple-500/25 via-transparent to-transparent',
  },
  {
    number: '03',
    title: 'Saling Memahami & Memaafkan',
    description:
      'Untuk kesalahan lain di luar perselingkuhan, kita akan selalu terbuka untuk berdiskusi, saling memaklumi, dan memperbaiki bersama.',
    glow: 'from-emerald-500/25 via-transparent to-transparent',
  },
  {
    number: '04',
    title: 'Setia Menemani Proses',
    description:
      'Berjuang dan bertumbuh bersama dari sekarang sampai lulus wisuda dan seterusnya.',
    glow: 'from-blue-400/20 via-purple-500/15 to-transparent',
  },
];

const ROLE_ITEMS = [
  {
    id: 'jaya',
    kicker: 'Tenis · Top',
    name: 'Abdul Kosim (Jaya)',
    subtitle: 'Menjaga arah, ritme, dan rasa aman',
    glow: 'from-blue-500/25 via-emerald-500/10 to-transparent',
    accentText: 'text-emerald-300',
    duties: [
      'Menjaga ritme hubungan tetap tenang, hangat, dan stabil seperti pukulan tenis yang mantap dan terarah.',
      'Menjadi tempat bersandar dan pelindung saat kamu lelah, serta berani bertanggung jawab.',
      'Mengambil inisiatif untuk memulai obrolan dan mencari jalan keluar saat ada masalah.',
      'Menepati komitmen dan membuktikan keseriusan lewat tindakan nyata, bukan sekadar janji.',
    ],
  },
  {
    id: 'fatir',
    kicker: 'Badminton · Bottom',
    name: 'Muhammad Fatir',
    subtitle: 'Menyeimbangkan, menghidupkan, dan melengkapi',
    glow: 'from-purple-500/25 via-blue-500/10 to-transparent',
    accentText: 'text-purple-300',
    duties: [
      'Menjaga suasana tetap ringan, hangat, dan hidup seperti permainan badminton yang lincah dan penuh perasaan.',
      'Terbuka untuk cerita, nggak memendam perasaan, dan nyaman menunjukkan sisi manja saat butuh ditemani.',
      'Saling peka, memberi dukungan, dan mengingatkan satu sama lain saat salah satu mulai lelah.',
      'Tetap menjadi dirimu sendiri—menemani proses dari kuliah hingga wisuda bareng.',
    ],
  },
];

export default function App() {
  const [decision, setDecision] = useState<SavedDecision | null>(() =>
    readSavedDecision()
  );
  const [personalNote, setPersonalNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [celebrationOpen, setCelebrationOpen] = useState(false);
  const [autoPlaySignal, setAutoPlaySignal] = useState(0);

  const accepted = decision?.answer === 'yes';

  const emailDraft = decision
    ? buildAnswerEmail(decision.answer, decision.decidedAt, personalNote)
    : null;

  const handleChoose = (choice: AnswerChoice) => {
    const nextDecision: SavedDecision = {
      answer: choice,
      decidedAt: new Date().toISOString(),
    };
    persistDecision(nextDecision);
    setDecision(nextDecision);
    setCopied(false);

    if (choice === 'yes') {
      setCelebrationOpen(true);
      setAutoPlaySignal((n) => n + 1);
    } else {
      setCelebrationOpen(false);
    }
  };

  const handleCopyMessage = async () => {
    if (!emailDraft) return;
    const textToCopy = `Kepada: ${OWNER_EMAIL}\nSubjek: ${emailDraft.subject}\n\n${emailDraft.body}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const handleReopenCelebration = () => {
    if (!accepted) return;
    setCelebrationOpen(true);
    setAutoPlaySignal((n) => n + 1);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="ambient-canvas min-h-svh text-slate-100">
      {/* Animasi hati hanya aktif jika memilih "Mau Jadi Pacar Aku ❤️" */}
      <HeartCanvas active={accepted && celebrationOpen} />

      {/* Top Navigation Bar — 3 zona ringkas, tinggi kompak */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050814]/75 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#beranda"
            className="whitespace-nowrap shrink-0 font-display text-lg font-semibold tracking-tight text-white"
          >
            Jaya &amp; Fatir
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex"
          >
            <a
              href="#cerita"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
            >
              Cerita
            </a>
            <a
              href="#visi"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
            >
              Visi
            </a>
            <a
              href="#komitmen"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
            >
              Komitmen
            </a>
            <a
              href="#pertanyaan"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
            >
              Pertanyaan
            </a>
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection('pertanyaan')}
            className="emerald-cta inline-flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-4 py-1.5 text-xs font-semibold sm:text-sm"
          >
            Buka Pertanyaan
          </button>
        </div>
        <div className="border-t border-white/5 bg-[#040713]/75 py-1.5">
          <LiveClock />
        </div>
      </header>

      <main>
        {/* 1. HERO — Pembuka & Bingkai Foto Muhammad Fatir */}
        <section
          id="beranda"
          className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20"
        >
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
            {/* Kolom Foto Muhammad Fatir */}
            <div className="order-1 mx-auto w-full max-w-[340px] sm:max-w-[380px] lg:order-2 lg:col-span-5 lg:max-w-none">
              <div className="glass-panel-luminous rounded-[28px] p-3 sm:p-4">
                <PortraitFrame
                  photo={FATIR_PHOTO}
                  aspectClassName="aspect-[4/5]"
                  className="w-full"
                  priority
                />
                <div className="mt-4 flex items-center justify-between px-2 pb-1 text-xs text-slate-300">
                  <span className="font-medium text-white">Muhammad Fatir</span>
                  <span className="text-emerald-300">Manajemen</span>
                </div>
              </div>
            </div>

            {/* Kolom Sapaan Tulus */}
            <div className="order-2 flex flex-col justify-center text-center lg:order-1 lg:col-span-7 lg:text-left">
              <p className="text-xs font-medium tracking-wide text-emerald-300 sm:text-sm">
                Dari Abdul Kosim (Engkos Jaya) · Untuk Kamu
              </p>

              <h1 className="mt-4 font-display text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.08] tracking-tight text-white">
                Hai, Muhammad Fatir. Ada Satu Hal yang Ingin Aku Sampaikan
              </h1>

              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-slate-300 sm:text-base lg:mx-0">
                Aku membuat halaman kecil ini dengan tenang dan sepenuh hati—agar
                kamu bisa membaca niat, harapan, dan komitmenku tanpa terburu-buru.
              </p>

              <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
                <button
                  type="button"
                  onClick={() => scrollToSection('cerita')}
                  className="emerald-cta inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-7 py-3 text-sm font-semibold sm:w-auto"
                >
                  Baca Cerita &amp; Niatku
                  <ArrowDown className="h-4 w-4" />
                </button>
                <a
                  href="#pertanyaan"
                  className="inline-flex min-h-[48px] w-full items-center justify-center whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 sm:w-auto"
                >
                  Langsung ke Pertanyaan
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-400 lg:justify-start">
                <span>Teknik Industri</span>
                <span aria-hidden="true">×</span>
                <span>Manajemen</span>
                <span aria-hidden="true">·</span>
                <span>Satu Tujuan untuk Jangka Panjang</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. CERITA & NIAT — Kenapa Aku Memilih Kamu */}
        <section
          id="cerita"
          className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="text-center">
            <p className="text-xs font-medium tracking-wide text-purple-300">
              Cerita &amp; Niat
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
              Kenapa Aku Memilih Kamu
            </h2>
          </div>

          <div className="glass-panel emerald-border-glow relative mt-8 overflow-hidden rounded-[28px] p-7 sm:p-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-purple-600/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-blue-600/20 blur-3xl"
            />

            <MessageCircleHeart
              aria-hidden="true"
              className="relative h-7 w-7 text-emerald-300"
            />

            <blockquote className="relative mt-5 font-display text-[clamp(1.25rem,2.5vw,1.7rem)] leading-[1.6] text-slate-100">
              “Aku merasa sangat nyaman sama kamu, Fatir, dan aku ingin kita
              saling menerima apa adanya. Aku serius ingin melangkah lebih jauh,
              tinggal bersama (living together), dan menjalani semuanya
              bareng-bareng. Aku pengen cukup satu orang saja untuk jangka
              panjang.”
            </blockquote>

            <div className="relative mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-5 text-sm text-slate-300">
              <span className="font-medium text-white">
                Abdul Kosim (Engkos Jaya)
              </span>
              <span className="text-xs text-slate-400">
                Untuk Muhammad Fatir
              </span>
            </div>
          </div>
        </section>

        {/* 3. TUJUAN HUBUNGAN — Visi Jangka Panjang */}
        <section
          id="visi"
          className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium tracking-wide text-blue-300">
              Tujuan Hubungan
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
              Visi Jangka Panjang
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
              Bukan sekadar cerita sesaat—ini arah yang ingin aku bangun bersama
              kamu dengan tenang dan konsisten.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {VISION_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.number}
                  className="glass-panel flex flex-col justify-between rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-1 sm:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${item.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-sans text-xs font-medium tabular-nums text-slate-400">
                        {item.number}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Alur Perjalanan Ringkas */}
          <div className="mt-8 border-t border-white/10 pt-6">
            <div className="grid grid-cols-2 gap-4 text-center sm:grid-cols-4">
              <div>
                <p className="text-xs font-medium text-emerald-300">Langkah 1</p>
                <p className="mt-1 text-sm text-slate-200">Mulai Bersama</p>
              </div>
              <div>
                <p className="text-xs font-medium text-blue-300">Langkah 2</p>
                <p className="mt-1 text-sm text-slate-200">Saling Menemani</p>
              </div>
              <div>
                <p className="text-xs font-medium text-purple-300">Langkah 3</p>
                <p className="mt-1 text-sm text-slate-200">Wisuda Bareng</p>
              </div>
              <div>
                <p className="text-xs font-medium text-emerald-300">Langkah 4</p>
                <p className="mt-1 text-sm text-slate-200">Living Together</p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. PRINSIP HIDUP & ATURAN HUBUNGAN — Komitmen Kita */}
        <section
          id="komitmen"
          className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium tracking-wide text-emerald-300">
              Prinsip Hidup &amp; Aturan Hubungan
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
              Komitmen Kita
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
              Empat pegangan sederhana agar kita selalu merasa aman, didengar,
              dan saling menjaga satu sama lain.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {COMMITMENT_ITEMS.map((item) => (
              <article
                key={item.number}
                className="glass-panel relative overflow-hidden rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-1 sm:p-7"
              >
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${item.glow}`}
                />
                <div className="relative">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-medium tabular-nums text-emerald-300">
                      {item.number}
                    </span>
                    <ShieldCheck
                      aria-hidden="true"
                      className="h-4 w-4 text-slate-400"
                    />
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold text-white">
                    {item.number}. {item.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Peran Kita — Jaya (Tenis / Top) & Fatir (Badminton / Bottom) */}
          <div className="mt-14 border-t border-white/10 pt-12">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-medium tracking-wide text-purple-300">
                Peran Kita
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
                Jaya (Tenis) &amp; Fatir (Badminton)
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                Dua gaya yang berbeda, tapi saling melengkapi di satu lapangan
                yang sama.
              </p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {ROLE_ITEMS.map((role) => (
                <article
                  key={role.id}
                  className="glass-panel relative overflow-hidden rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-1 sm:p-7"
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${role.glow}`}
                  />
                  <div className="relative">
                    <p
                      className={`text-xs font-medium tracking-wide ${role.accentText}`}
                    >
                      {role.kicker}
                    </p>
                    <h4 className="mt-2 font-display text-xl font-semibold text-white">
                      {role.name}
                    </h4>
                    <p className="mt-1 text-xs text-slate-400">
                      {role.subtitle}
                    </p>

                    <ul className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm leading-relaxed text-slate-300">
                      {role.duties.map((duty, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 text-xs font-semibold tabular-nums ${role.accentText}`}
                          >
                            0{idx + 1}
                          </span>
                          <span>{duty}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>

            <p className="mx-auto mt-8 max-w-xl text-center font-display text-lg italic leading-relaxed text-slate-200">
              “Bukan soal siapa yang lebih kuat—kita saling melengkapi. Aku
              cuman mau kamu nerima aku apa adanya.”
            </p>
          </div>
        </section>

        {/* 5. THE BIG QUESTION */}
        <section
          id="pertanyaan"
          className="mx-auto max-w-3xl px-4 pb-24 pt-14 sm:px-6 sm:pb-28 sm:pt-20 lg:px-8"
        >
          <div className="glass-panel-luminous rounded-[32px] p-7 text-center sm:p-12">
            <p className="text-xs font-medium tracking-wide text-emerald-300">
              Satu Pertanyaan Terakhir
            </p>

            <h2 className="mt-3 font-display text-[clamp(1.65rem,3.6vw,2.5rem)] font-semibold leading-[1.25] text-white">
              “Aku sayang dan nyaman sama kamu, Muhammad Fatir. Mau nggak kamu
              jadi pacar aku?”
            </h2>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-300">
              Kedua tombol di bawah ini bisa kamu pilih dengan bebas dan jujur
              sesuai perasaanmu.
            </p>

            {/* Dua tombol pilihan jelas, sejajar, selalu aktif */}
            <div className="mt-9 flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => handleChoose('yes')}
                className="emerald-cta inline-flex min-h-[54px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-7 py-3.5 text-sm font-semibold sm:text-base"
              >
                Mau Jadi Pacar Aku ❤️
              </button>

              <button
                type="button"
                onClick={() => handleChoose('no')}
                className="inline-flex min-h-[54px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 sm:text-base"
              >
                Belum Bisa / Tidak
              </button>
            </div>

            {/* Ringkasan jawaban + pengiriman manual ke email tanpa server */}
            {decision && emailDraft && (
              <div
                className={`mt-8 rounded-2xl border p-6 text-center ${
                  accepted
                    ? 'border-emerald-400/30 bg-emerald-500/10'
                    : 'border-white/15 bg-slate-900/60'
                }`}
              >
                <p
                  className={`inline-flex items-center gap-2 text-xs font-medium ${
                    accepted ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {accepted && <Heart className="h-3.5 w-3.5 fill-current" />}
                  Jawabanmu saat ini
                  {decision.decidedAt
                    ? ` · ${formatIndonesianDateTime(decision.decidedAt)}`
                    : ''}
                </p>

                <p
                  className={`mt-3 text-[15px] leading-relaxed ${
                    accepted ? 'text-slate-100' : 'text-slate-200'
                  }`}
                >
                  {accepted
                    ? '“Terima kasih sudah menerima aku, Muhammad Fatir! Semangat terus ya, semoga kita selalu bersama, saling terbuka, dan wisuda bareng! — Dari Abdul Kosim (Engkos Jaya)”'
                    : '“Terima kasih sudah jujur ya, Fatir. Ya udah, itu pilihan kamu dan aku menghargai keputusanmu. Semoga kamu selalu baik-baik saja dan sukses terus dengan kuliah Manajemenmu. — Abdul Kosim (Engkos Jaya)”'}
                </p>

                {/* Kolom Unduh Sertifikat Jadian PDF — hanya tampil jika menerima */}
                {accepted && <CertificateCard decidedAtIso={decision.decidedAt} />}

                {/* Form catatan opsional + tombol kirim manual ke email */}
                <div className="mx-auto mt-6 max-w-md border-t border-white/10 pt-5 text-left">
                  <label
                    htmlFor="personal-note"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Pesan tambahan untuk Jaya (opsional)
                  </label>
                  <textarea
                    id="personal-note"
                    rows={3}
                    value={personalNote}
                    onChange={(e) => setPersonalNote(e.target.value)}
                    placeholder="Tulis pesan jujurmu di sini sebelum dikirim ke email..."
                    className="mt-2 w-full resize-none rounded-xl border border-white/15 bg-[#060b1d]/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/60 focus:outline-none"
                  />

                  <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                    <a
                      href={emailDraft.mailtoHref}
                      className="emerald-cta inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold"
                    >
                      <Mail className="h-4 w-4 shrink-0" />
                      Kirim ke Email Jaya
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyMessage()}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 shrink-0 text-emerald-300" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 shrink-0" />
                          Salin Pesan
                        </>
                      )}
                    </button>
                  </div>

                  <p className="mt-2.5 text-center text-xs text-slate-400">
                    Tujuan email manual:{' '}
                    <span className="text-slate-200">{OWNER_EMAIL}</span>
                  </p>
                </div>

                {accepted && (
                  <button
                    type="button"
                    onClick={handleReopenCelebration}
                    className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-emerald-300/40 bg-emerald-400/15 px-5 py-2 text-sm font-medium text-emerald-200 transition-colors hover:bg-emerald-400/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
                  >
                    Lihat Foto Bersama &amp; Putar Suara
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-8 text-center">
        <p className="px-4 text-xs text-slate-400">
          Abdul Kosim (Engkos Jaya) · Untuk Muhammad Fatir
        </p>
      </footer>

      {/* Modal Perayaan — hanya tampil jika jawaban adalah 'yes' */}
      <CelebrationModal
        open={accepted && celebrationOpen}
        autoPlaySignal={autoPlaySignal}
        decidedAtIso={accepted ? decision?.decidedAt : undefined}
        mailtoHref={emailDraft?.mailtoHref}
        onClose={() => setCelebrationOpen(false)}
      />
    </div>
  );
}
