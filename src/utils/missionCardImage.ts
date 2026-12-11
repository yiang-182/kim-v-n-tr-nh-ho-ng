import {
  FINAL_GROUP_DEADLINE,
  PENALTY_NOTICE,
  REPORT_TO_LEADER_NOTICE,
  TOPIC_TITLE,
  type MissionDefinition,
} from '../game/missions';

const BLOOD_DOSSIER_BG = '/src/assets/images/mission_blood_dossier_1796992305251.jpg';

let cachedBgPromise: Promise<HTMLImageElement | null> | null = null;

function loadBackdropImage(): Promise<HTMLImageElement | null> {
  if (cachedBgPromise) return cachedBgPromise;
  cachedBgPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = BLOOD_DOSSIER_BG;
  });
  return cachedBgPromise;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawBloodDrips(ctx: CanvasRenderingContext2D, width: number) {
  const drips = [
    { x: 95, len: 68, r: 6 },
    { x: 112, len: 38, r: 4 },
    { x: 265, len: 52, r: 5 },
    { x: 470, len: 84, r: 7 },
    { x: 486, len: 42, r: 4 },
    { x: 760, len: 60, r: 5 },
    { x: 940, len: 92, r: 7 },
    { x: 958, len: 48, r: 4 },
    { x: 1110, len: 70, r: 6 },
  ];

  ctx.save();
  for (const d of drips) {
    const grad = ctx.createLinearGradient(d.x, 0, d.x, d.len);
    grad.addColorStop(0, 'rgba(153, 27, 27, 0.92)');
    grad.addColorStop(0.7, 'rgba(185, 28, 28, 0.85)');
    grad.addColorStop(1, 'rgba(127, 29, 29, 0.95)');
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(d.x - d.r * 0.65, 0);
    ctx.lineTo(d.x + d.r * 0.65, 0);
    ctx.lineTo(d.x + d.r * 0.35, d.len - d.r);
    ctx.arc(d.x, d.len - d.r, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export async function renderMissionCardDataUrl(
  mission: MissionDefinition,
  playerNames: string[],
): Promise<string> {
  const width = 1200;
  const height = 900;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Base dark obsidian fill
  ctx.fillStyle = '#070608';
  ctx.fillRect(0, 0, width, height);

  // Layer generated horror blood-stained metallic backdrop
  const bgImg = await loadBackdropImage();
  if (bgImg) {
    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.drawImage(bgImg, 0, 0, width, height);
    ctx.restore();
  }

  // Contrast scrim so text remains razor sharp over splatters & scratches
  const scrim = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    120,
    width * 0.5,
    height * 0.5,
    760,
  );
  scrim.addColorStop(0, 'rgba(8, 7, 10, 0.72)');
  scrim.addColorStop(1, 'rgba(4, 3, 5, 0.88)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, width, height);

  // Procedural blood drips at top border
  drawBloodDrips(ctx, width);

  // Outer crimson tactical frame
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.85)';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  ctx.strokeStyle = 'rgba(153, 27, 27, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // Header kicker
  ctx.fillStyle = '#f87171';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(
    `HỒ SƠ ĐỊNH MỆNH · NHIỆM VỤ ${String(mission.order).padStart(2, '0')} (${mission.sectionCode.toUpperCase()})`,
    72,
    98,
  );

  // Tilted bloody LOCKED stamp top-right
  ctx.save();
  ctx.translate(1010, 128);
  ctx.rotate(-0.14);
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.92)';
  ctx.lineWidth = 4;
  ctx.fillStyle = 'rgba(127, 29, 29, 0.42)';
  ctx.fillRect(-130, -34, 260, 68);
  ctx.strokeRect(-130, -34, 260, 68);
  ctx.fillStyle = '#fecaca';
  ctx.font = '700 26px "Oswald", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ĐÃ KHÓA SUẤT', 0, 10);
  ctx.restore();

  // Mission Title
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 58px "Oswald", sans-serif';
  const titleLines = wrapTextLines(ctx, mission.title.toUpperCase(), 780, 2);
  let cursorY = 175;
  for (const line of titleLines) {
    ctx.fillText(line, 72, cursorY);
    cursorY += 66;
  }

  // Topic subtitle
  ctx.fillStyle = '#d6d3d1';
  ctx.font = '500 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`Đề tài: “${TOPIC_TITLE}”`, 72, cursorY + 4);
  cursorY += 46;

  // Player Box
  const playerLabel =
    playerNames.length > 0
      ? playerNames.map((n) => `Người chơi: ${n}`).join('  ·  ')
      : 'Người chơi: Đã xác nhận';
  ctx.fillStyle = 'rgba(127, 29, 29, 0.36)';
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
  ctx.lineWidth = 2;
  ctx.fillRect(72, cursorY, width - 144, 86);
  ctx.strokeRect(72, cursorY, width - 144, 86);

  ctx.fillStyle = '#fca5a5';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('DANH TÍNH ĐÃ KHÓA TRÊN THIẾT BỊ & BẢNG CHÍNH', 96, cursorY + 32);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 28px "Be Vietnam Pro", sans-serif';
  const playerLines = wrapTextLines(ctx, playerLabel, width - 192, 1);
  ctx.fillText(playerLines[0] ?? playerLabel, 96, cursorY + 68);
  cursorY += 110;

  // Deadline alert box
  ctx.fillStyle = 'rgba(24, 16, 18, 0.92)';
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
  ctx.lineWidth = 2;
  ctx.fillRect(72, cursorY, width - 144, 96);
  ctx.strokeRect(72, cursorY, width - 144, 96);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(`THỜI HẠN HOÀN THÀNH: ${mission.deadline.toUpperCase()}`, 96, cursorY + 38);

  ctx.fillStyle = '#e7e5e4';
  ctx.font = '400 20px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`Mốc chung toàn đội: ${FINAL_GROUP_DEADLINE}`, 96, cursorY + 72);
  cursorY += 120;

  // Summary / Collaboration Note
  const bodyCopy = mission.collaborationNote
    ? mission.collaborationNote
    : mission.summary;
  ctx.fillStyle = '#e7e5e4';
  ctx.font = '400 21px "Be Vietnam Pro", sans-serif';
  const summaryLines = wrapTextLines(ctx, bodyCopy, width - 144, 4);
  for (const line of summaryLines) {
    ctx.fillText(line, 72, cursorY);
    cursorY += 30;
  }

  // Bottom Horror Penalty & Leader Report Box
  const footerY = 716;
  ctx.fillStyle = 'rgba(69, 10, 10, 0.85)';
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.95)';
  ctx.lineWidth = 2.5;
  ctx.fillRect(72, footerY, width - 144, 120);
  ctx.strokeRect(72, footerY, width - 144, 120);

  ctx.fillStyle = '#fecaca';
  ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`⚠ ${PENALTY_NOTICE.toUpperCase()}`, 96, footerY + 46);

  ctx.fillStyle = '#ffffff';
  ctx.font = '500 21px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`→ ${REPORT_TO_LEADER_NOTICE}`, 96, footerY + 86);

  return canvas.toDataURL('image/png');
}

export function downloadMissionCardDataUrl(
  dataUrl: string,
  missionOrder: number,
  playerLabel: string,
): void {
  if (!dataUrl) return;
  const safeSlug = playerLabel
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u00C0-\u1EF9]+/gi, '-')
    .replace(/^-+|-+$/g, '');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `nhiem-vu-${String(missionOrder).padStart(2, '0')}-${safeSlug || 'nguoi-choi'}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
