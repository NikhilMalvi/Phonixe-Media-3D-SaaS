import * as THREE from 'three';

function roundRect(ctx, x, y, w, h, r) {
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

function makeTex(canvas, maxAniso) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, maxAniso || 4);
  t.needsUpdate = true;
  return t;
}

/**
 * Generates cohesive Imperial Midnight Sapphire & 24K Liquid Gold
 * screen textures for all 5 floating 3D campaign devices orbiting the Phoenix.
 */
export function createDeviceScreenTexture(channel, maxAniso = 4) {
  const isWide = channel.id === 'youtube';
  const w = isWide ? 820 : 480;
  const h = isWide ? 480 : 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Cohesive Midnight Sapphire glass card palette — alternating tonal depth, zero jarring white slabs
  const elevatedTone = channel.id === 'instagram' || channel.id === 'x';
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  if (elevatedTone) {
    bgGrad.addColorStop(0, '#122A4C');
    bgGrad.addColorStop(1, '#09182E');
  } else {
    bgGrad.addColorStop(0, '#0E223E');
    bgGrad.addColorStop(1, '#061121');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(242, 202, 102, 0.52)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  ctx.fillStyle = '#F7F3E9';
  ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(channel.name, 30, 52);

  ctx.fillStyle = '#F2CA66';
  ctx.font = '500 17px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(channel.bestTime, w - 30, 50);
  ctx.textAlign = 'left';

  // Artwork canvas
  const ax = 28;
  const ay = 78;
  const aw = w - 56;
  const ah = isWide ? 242 : 400;

  ctx.save();
  roundRect(ctx, ax, ay, aw, ah, 18);
  ctx.clip();

  if (channel.id === 'instagram') {
    const g = ctx.createLinearGradient(ax, ay, ax + aw, ay + ah);
    g.addColorStop(0, '#183760');
    g.addColorStop(1, '#081529');
    ctx.fillStyle = g;
    ctx.fillRect(ax, ay, aw, ah);
    ctx.fillStyle = 'rgba(242, 202, 102, 0.14)';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + aw * 0.62, ay);
    ctx.lineTo(ax + aw * 0.22, ay + ah);
    ctx.lineTo(ax, ay + ah);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0D213D';
    ctx.fillRect(ax, ay + ah * 0.72, aw, ah * 0.28);
    // Obsidian & 24K gold luxury bottle silhouette
    ctx.fillStyle = '#050D1A';
    roundRect(ctx, ax + aw * 0.34, ay + ah * 0.28, aw * 0.32, ah * 0.48, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 202, 102, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#F2CA66';
    roundRect(ctx, ax + aw * 0.42, ay + ah * 0.16, aw * 0.16, ah * 0.14, 4);
    ctx.fill();
    ctx.fillStyle = '#F7F3E9';
    roundRect(ctx, ax + aw * 0.39, ay + ah * 0.42, aw * 0.22, ah * 0.18, 4);
    ctx.fill();
    ctx.fillStyle = '#081526';
    ctx.font = '600 17px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SOLIS', ax + aw * 0.5, ay + ah * 0.525);
    ctx.textAlign = 'left';
  } else if (channel.id === 'tiktok') {
    const g = ctx.createLinearGradient(ax, ay, ax, ay + ah);
    g.addColorStop(0, '#143055');
    g.addColorStop(1, '#06101F');
    ctx.fillStyle = g;
    ctx.fillRect(ax, ay, aw, ah);
    ctx.strokeStyle = 'rgba(242,202,102,0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ax + aw * 0.5, ay + ah * 0.45, 98, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#F0C65B';
    ctx.beginPath();
    ctx.arc(ax + aw * 0.5, ay + ah * 0.45, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#081526';
    ctx.beginPath();
    ctx.moveTo(ax + aw * 0.5 - 15, ay + ah * 0.45 - 22);
    ctx.lineTo(ax + aw * 0.5 + 24, ay + ah * 0.45);
    ctx.lineTo(ax + aw * 0.5 - 15, ay + ah * 0.45 + 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(203,213,228,0.20)';
    ctx.fillRect(ax + 24, ay + ah - 28, aw - 48, 4);
    ctx.fillStyle = '#F2CA66';
    ctx.fillRect(ax + 24, ay + ah - 28, (aw - 48) * 0.72, 4);
    ctx.fillStyle = '#F7F3E9';
    ctx.font = '500 15px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('REEL · 0:20 · 4K', ax + 24, ay + 36);
  } else if (channel.id === 'linkedin') {
    ctx.fillStyle = '#061121';
    ctx.fillRect(ax, ay, aw, ah);
    ctx.fillStyle = '#F2CA66';
    ctx.font = '500 14px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('QUARTERLY BRIEF', ax + 26, ay + 40);
    ctx.fillStyle = '#F7F3E9';
    ctx.font = '600 38px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('CAC fell 34%', ax + 26, ay + 96);
    ctx.fillText('from organic', ax + 26, ay + 134);
    const bars = [82, 108, 128, 146, 178, 212];
    bars.forEach((bh, i) => {
      ctx.fillStyle = i === 5 ? '#F0C65B' : '#264974';
      roundRect(ctx, ax + 26 + i * 62, ay + ah - 32 - bh, 42, bh, 6);
      ctx.fill();
    });
  } else if (channel.id === 'youtube') {
    const g = ctx.createLinearGradient(ax, ay, ax + aw, ay + ah);
    g.addColorStop(0, '#16355E');
    g.addColorStop(1, '#06101F');
    ctx.fillStyle = g;
    ctx.fillRect(ax, ay, aw, ah);
    ctx.strokeStyle = 'rgba(242,202,102,0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ax + aw * 0.5, ay + ah * 0.5, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#F0C65B';
    ctx.beginPath();
    ctx.arc(ax + aw * 0.5, ay + ah * 0.5, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#081526';
    ctx.beginPath();
    ctx.moveTo(ax + aw * 0.5 - 10, ay + ah * 0.5 - 16);
    ctx.lineTo(ax + aw * 0.5 + 18, ay + ah * 0.5);
    ctx.lineTo(ax + aw * 0.5 - 10, ay + ah * 0.5 + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F7F3E9';
    ctx.font = '500 18px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('FILM · 10:12', ax + 28, ay + ah - 24);
  } else {
    ctx.fillStyle = '#0B1D36';
    ctx.fillRect(ax, ay, aw, ah);
    ctx.fillStyle = '#F2CA66';
    ctx.font = '500 14px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('LAUNCH THREAD 01/05', ax + 28, ay + 44);
    ctx.fillStyle = '#F7F3E9';
    ctx.font = '600 40px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Ship calmer.', ax + 28, ay + 114);
    ctx.fillText('Measure true', ax + 28, ay + 156);
    ctx.fillText('revenue lift.', ax + 28, ay + 198);
    ctx.fillStyle = '#CBD5E4';
    ctx.font = '400 19px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('5 channels · 1 golden clock', ax + 28, ay + 258);
  }
  ctx.restore();

  // Editorial serif footer
  const ty = ay + ah + 48;
  ctx.fillStyle = '#F7F3E9';
  ctx.font = '600 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(channel.headline, 30, ty);

  ctx.fillStyle = '#98A9C2';
  ctx.font = '400 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(channel.format, 30, ty + 32);

  ctx.fillStyle = '#F2CA66';
  ctx.font = '500 24px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(channel.metricValue, w - 30, ty + 32);
  ctx.textAlign = 'left';

  return makeTex(canvas, maxAniso);
}
