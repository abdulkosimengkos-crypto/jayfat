import { OWNER_EMAIL } from '../config/media';

export type AnswerChoice = 'yes' | 'no';

export function formatIndonesianDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function buildAnswerEmail(
  answer: AnswerChoice,
  decidedAt: string,
  personalNote: string
): { subject: string; body: string; mailtoHref: string } {
  const label =
    answer === 'yes' ? 'Mau Jadi Pacar Aku ❤️' : 'Belum Bisa / Tidak';
  const timeText = formatIndonesianDateTime(decidedAt);
  const trimmedNote = personalNote.trim();

  const subject =
    answer === 'yes'
      ? 'Jawaban Muhammad Fatir: Mau Jadi Pacar Aku'
      : 'Jawaban Muhammad Fatir: Belum Bisa / Tidak';

  const lines = [
    'Halo Abdul Kosim (Engkos Jaya),',
    '',
    `Pilihan Muhammad Fatir: ${label}`,
    `Waktu menjawab: ${timeText}`,
  ];

  if (trimmedNote) {
    lines.push('', 'Pesan tambahan dari Fatir:', trimmedNote);
  }

  lines.push('', '— Dikirim manual dari halaman Jaya & Fatir');

  const body = lines.join('\n');
  const mailtoHref = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  return { subject, body, mailtoHref };
}
