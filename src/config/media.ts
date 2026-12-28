/**
 * KONFIGURASI FOTO & AUDIO
 * -------------------------
 * Ganti nilai `src` di bawah ini jika ingin menukar atau mengganti foto asli.
 * Jika sudah memiliki rekaman suara (misalnya ucapan "good luck, have fun"),
 * letakkan file audio di folder /public/assets/audio/ucapan.mp3 lalu isi
 * `CUSTOM_AUDIO_URL` dengan '/assets/audio/ucapan.mp3'.
 */

export interface PhotoConfig {
  src: string;
  alt: string;
  name: string;
  major: string;
  /** Kelas utilitas Tailwind agar posisi wajah pas di tengah bingkai */
  imgClassName: string;
}

export const FATIR_PHOTO: PhotoConfig = {
  src: '/assets/aistudio/WhatsApp_Image_2026-12-28_at_23.16.28_ee1ecc0c.jpeg',
  alt: 'Potret Muhammad Fatir',
  name: 'Muhammad Fatir',
  major: 'Manajemen',
  imgClassName: 'object-cover object-[0%_8%] scale-[1.28] origin-[0%_10%]',
};

export const ABDUL_PHOTO: PhotoConfig = {
  src: '/assets/aistudio/WhatsApp_Image_2026-12-28_at_23.17.33_02fc66d2.jpeg',
  alt: 'Potret Abdul Kosim (Engkos Jaya)',
  name: 'Abdul Kosim (Engkos Jaya)',
  major: 'Teknik Industri',
  imgClassName: 'object-cover object-[70%_42%] scale-[1.55] origin-[70%_42%]',
};

/**
 * Kosongkan string ini ('') untuk memutar melodi chime ceria otomatis
 * menggunakan Web Audio API. Isi dengan path file (misal '/assets/audio/ucapan.mp3')
 * untuk memutar rekaman suara sendiri via elemen <audio>.
 */
export const CUSTOM_AUDIO_URL = '';

export const STORAGE_KEY = 'engkos_fatir_answer_v1';

export const OWNER_EMAIL = 'abdulkosimengkos@gmail.com';
