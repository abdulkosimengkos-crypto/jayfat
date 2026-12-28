import { jsPDF } from 'jspdf';
import { ABDUL_PHOTO, FATIR_PHOTO } from '../config/media';

export interface EnglishMoment {
  weekday: string;
  dateText: string;
  timeText: string;
}

export function formatCertificateMoment(iso: string): EnglishMoment {
  const date = new Date(iso);
  const validDate = Number.isNaN(date.getTime()) ? new Date() : date;

  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(
    validDate
  );
  const dateText = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(validDate);

  const hh = String(validDate.getHours()).padStart(2, '0');
  const mm = String(validDate.getMinutes()).padStart(2, '0');
  const ss = String(validDate.getSeconds()).padStart(2, '0');
  const timeText = `${hh}:${mm}:${ss}`;

  return { weekday, dateText, timeText };
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Draws a portrait cropped cleanly so the face stays centered inside the frame.
 * cropRect is proportional [sx, sy, sw, sh] from the source image (0..1).
 */
function drawCroppedPortrait(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  cropRect: [number, number, number, number],
  fallbackLabel: string
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 26);
  ctx.clip();

  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#0e1a3d');
  grad.addColorStop(0.55, '#1d143f');
  grad.addColorStop(1, '#082623');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const [fx, fy, fw, fh] = cropRect;
    const sx = img.naturalWidth * fx;
    const sy = img.naturalHeight * fy;
    const sw = img.naturalWidth * fw;
    const sh = img.naturalHeight * fh;

    const srcRatio = sw / sh;
    const dstRatio = w / h;
    let drawSw = sw;
    let drawSh = sh;
    let drawSx = sx;
    let drawSy = sy;

    if (srcRatio > dstRatio) {
      drawSw = sh * dstRatio;
      drawSx = sx + (sw - drawSw) / 2;
    } else {
      drawSh = sw / dstRatio;
      drawSy = sy + (sh - drawSh) / 2;
    }

    ctx.drawImage(img, drawSx, drawSy, drawSw, drawSh, x, y, w, h);
  } else {
    ctx.fillStyle = '#a7f3d0';
    ctx.font = '600 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fallbackLabel, x + w / 2, y + h / 2);
  }

  ctx.restore();

  // Luminous rim border
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 26);
  const borderGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  borderGrad.addColorStop(0, 'rgba(96, 165, 250, 0.85)');
  borderGrad.addColorStop(0.5, 'rgba(192, 132, 252, 0.85)');
  borderGrad.addColorStop(1, 'rgba(52, 211, 153, 0.95)');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a clean, minimalist shoulder-to-shoulder friends ("rangkul") emblem —
 * no heart icon, warm and suitable for printing on a wall frame.
 */
function drawFriendsEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.save();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  const bg = ctx.createLinearGradient(
    cx - radius,
    cy - radius,
    cx + radius,
    cy + radius
  );
  bg.addColorStop(0, '#2563eb');
  bg.addColorStop(0.5, '#7c3aed');
  bg.addColorStop(1, '#10b981');
  ctx.fillStyle = bg;
  ctx.shadowColor = 'rgba(52, 211, 153, 0.45)';
  ctx.shadowBlur = 28;
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(209, 250, 229, 0.82)';
  ctx.stroke();

  // Minimalist white line-art of two friends side by side with an arm around each other
  const s = radius / 58;
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4.6 * s;

  // Left friend head
  ctx.beginPath();
  ctx.arc(cx - 12 * s, cy - 11 * s, 8.2 * s, 0, Math.PI * 2);
  ctx.fill();

  // Right friend head
  ctx.beginPath();
  ctx.arc(cx + 12 * s, cy - 11 * s, 8.2 * s, 0, Math.PI * 2);
  ctx.fill();

  // Left shoulder & torso arc
  ctx.beginPath();
  ctx.moveTo(cx - 26 * s, cy + 20 * s);
  ctx.quadraticCurveTo(cx - 24 * s, cy + 2 * s, cx - 12 * s, cy + 2 * s);
  ctx.quadraticCurveTo(cx - 3 * s, cy + 2 * s, cx, cy + 12 * s);
  ctx.stroke();

  // Right shoulder & torso arc
  ctx.beginPath();
  ctx.moveTo(cx + 26 * s, cy + 20 * s);
  ctx.quadraticCurveTo(cx + 24 * s, cy + 2 * s, cx + 12 * s, cy + 2 * s);
  ctx.quadraticCurveTo(cx + 3 * s, cy + 2 * s, cx, cy + 12 * s);
  ctx.stroke();

  // Arm around shoulder ("rangkul") connecting both figures warmly
  ctx.beginPath();
  ctx.moveTo(cx - 18 * s, cy + 6 * s);
  ctx.quadraticCurveTo(cx, cy - 2 * s, cx + 21 * s, cy + 5 * s);
  ctx.stroke();

  ctx.restore();
}

function drawCornerAccent(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dx: number,
  dy: number
) {
  ctx.save();
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + dx * 48, y);
  ctx.lineTo(x, y);
  ctx.lineTo(x, y + dy * 48);
  ctx.stroke();
  ctx.restore();
}

export async function renderCertificateCanvas(
  decidedAtIso: string
): Promise<HTMLCanvasElement> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue with available fonts
    }
  }

  const [abdulImg, fatirImg] = await Promise.all([
    loadImage(ABDUL_PHOTO.src),
    loadImage(FATIR_PHOTO.src),
  ]);

  const moment = formatCertificateMoment(decidedAtIso);

  const W = 2480;
  const H = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas is not supported in this browser.');
  }

  // Deep midnight gradient background
  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, '#050814');
  baseGrad.addColorStop(0.45, '#0b1230');
  baseGrad.addColorStop(1, '#06191a');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle royal blue, electric purple, and emerald glows
  const glows: Array<[number, number, number, string]> = [
    [340, 220, 760, 'rgba(37, 99, 235, 0.28)'],
    [W - 320, 320, 720, 'rgba(124, 58, 237, 0.26)'],
    [W / 2, H - 160, 820, 'rgba(16, 185, 129, 0.18)'],
  ];
  for (const [gx, gy, gr, color] of glows) {
    const rg = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    rg.addColorStop(0, color);
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
  }

  // Outer card frame
  drawRoundedRect(ctx, 78, 78, W - 156, H - 156, 36);
  const frameGrad = ctx.createLinearGradient(78, 78, W - 78, H - 78);
  frameGrad.addColorStop(0, 'rgba(96, 165, 250, 0.65)');
  frameGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.65)');
  frameGrad.addColorStop(1, 'rgba(52, 211, 153, 0.85)');
  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Inner hairline border
  drawRoundedRect(ctx, 112, 112, W - 224, H - 224, 24);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Corner ornaments
  drawCornerAccent(ctx, 112, 112, 1, 1);
  drawCornerAccent(ctx, W - 112, 112, -1, 1);
  drawCornerAccent(ctx, 112, H - 112, 1, -1);
  drawCornerAccent(ctx, W - 112, H - 112, -1, -1);

  // Main Title (English, no top label, no certificate number)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 84px "Fraunces", Georgia, serif';
  ctx.fillText('Abdul Kosim & Muhammad Fatir', W / 2, 310);

  // Subtitle in English
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'Engkos Jaya (Industrial Engineering)   ·   Muhammad Fatir (Management)',
    W / 2,
    376
  );

  // Subtle divider line
  const divGrad = ctx.createLinearGradient(W / 2 - 380, 0, W / 2 + 380, 0);
  divGrad.addColorStop(0, 'rgba(52, 211, 153, 0)');
  divGrad.addColorStop(0.5, 'rgba(110, 231, 183, 0.75)');
  divGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
  ctx.fillStyle = divGrad;
  ctx.fillRect(W / 2 - 380, 418, 760, 2);

  // Side-by-side portraits with shoulder-to-shoulder friends ("rangkul") emblem
  const pW = 285;
  const pH = 360;
  const gap = 140;
  const pY = 490;
  const leftX = W / 2 - pW - gap / 2;
  const rightX = W / 2 + gap / 2;

  drawCroppedPortrait(
    ctx,
    abdulImg,
    leftX,
    pY,
    pW,
    pH,
    [0.26, 0.16, 0.62, 0.66],
    'AK'
  );
  drawCroppedPortrait(
    ctx,
    fatirImg,
    rightX,
    pY,
    pW,
    pH,
    [0.0, 0.05, 0.54, 0.58],
    'MF'
  );

  drawFriendsEmblem(ctx, W / 2, pY + pH / 2, 58);

  // Caption names under photos
  ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('Abdul Kosim (Jaya)', leftX + pW / 2, pY + pH + 46);
  ctx.fillText('Muhammad Fatir', rightX + pW / 2, pY + pH + 46);

  // Structured Timestamp Panel (Day · Date · Time — English only)
  const panelX = 340;
  const panelY = 955;
  const panelW = W - 680;
  const panelH = 178;

  ctx.save();
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 24);
  ctx.fillStyle = 'rgba(15, 23, 52, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  const cols = [
    { label: 'DAY', value: moment.weekday },
    { label: 'DATE', value: moment.dateText },
    { label: 'TIME', value: moment.timeText },
  ];

  const colW = panelW / cols.length;
  cols.forEach((col, i) => {
    const cx = panelX + colW * i + colW / 2;

    if (i > 0) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(panelX + colW * i, panelY + 34);
      ctx.lineTo(panelX + colW * i, panelY + panelH - 34);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(col.label, cx, panelY + 68);

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 36px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(col.value, cx, panelY + 124);
  });

  // Sincere English Quote
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'italic 34px "Fraunces", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    '“Walking side by side with trust, honesty, and respect—',
    W / 2,
    1228
  );
  ctx.fillText(
    'supporting each other until graduation day and every chapter ahead.”',
    W / 2,
    1278
  );

  // Dual Signature Lines (English)
  const sigY = 1485;
  const sigLineW = 460;
  const leftSigCx = 660;
  const rightSigCx = W - 660;

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 2;

  ctx.font = 'italic 44px "Fraunces", Georgia, serif';
  ctx.fillStyle = '#a7f3d0';
  ctx.fillText('Abdul Kosim', leftSigCx, sigY - 22);
  ctx.beginPath();
  ctx.moveTo(leftSigCx - sigLineW / 2, sigY);
  ctx.lineTo(leftSigCx + sigLineW / 2, sigY);
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Abdul Kosim (Engkos Jaya)', leftSigCx, sigY + 46);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Industrial Engineering', leftSigCx, sigY + 80);

  ctx.font = 'italic 44px "Fraunces", Georgia, serif';
  ctx.fillStyle = '#c4b5fd';
  ctx.fillText('Muhammad Fatir', rightSigCx, sigY - 22);
  ctx.beginPath();
  ctx.moveTo(rightSigCx - sigLineW / 2, sigY);
  ctx.lineTo(rightSigCx + sigLineW / 2, sigY);
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Muhammad Fatir', rightSigCx, sigY + 46);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Management', rightSigCx, sigY + 80);

  // Clean English footer line
  ctx.fillStyle = '#64748b';
  ctx.font = '400 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `Jaya & Fatir · Recorded on ${moment.weekday}, ${moment.dateText} at ${moment.timeText}`,
    W / 2,
    H - 135
  );

  return canvas;
}

export async function downloadCertificatePdf(
  decidedAtIso: string
): Promise<void> {
  const canvas = await renderCertificateCanvas(decidedAtIso);
  const imgData = canvas.toDataURL('image/jpeg', 0.94);

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  pdf.addImage(imgData, 'JPEG', 0, 0, pageWidth, pageHeight);

  pdf.save('Jaya-and-Fatir-Keepsake.pdf');
}
