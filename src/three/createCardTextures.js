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
 * Generates crisp, editorial, Swiss-gallery social device screen textures
 * for the floating 3D campaign artifacts orbiting the metallic-gold Phoenix.
 */
export function createDeviceScreenTexture(channel, maxAniso = 4) {
  const isWide = channel.id === 'youtube';
  const w = isWide ? 820 : 480;
  const h = isWide ? 480 : 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Haute travertine silk & rich obsidian noir editorial cards
  const darkCard = channel.id === 'tiktok' || channel.id === 'youtube';
  ctx.fillStyle = darkCard ? '#1C1815' : '#F6F1E8';
  ctx.fillRect(0, 0, w, h);

  if (darkCard) {
    ctx.strokeStyle = 'rgba(234, 199, 115, 0.48)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
  }

  ctx.fillStyle = darkCard ? '#F3EFE6' : '#161210';
  ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(channel.name, 30, 52);

  ctx.fillStyle = darkCard ? '#EAC773' : '#785312';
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
    // Editorial sunlit luxury bottle composition
    const g = ctx.createLinearGradient(ax, ay, ax + aw, ay + ah);
    g.addColorStop(0, '#EFE9DC');
    g.addColorStop(1, '#DFD5C0');
    ctx.fillStyle = g;
    ctx.fillRect(ax, ay, aw, ah);
    // Sun shaft
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + aw * 0.58, ay);
    ctx.lineTo(ax + aw * 0.24, ay + ah);
    ctx.lineTo(ax, ay + ah);
    ctx.closePath();
    ctx.fill();
    // Pedestal
    ctx.fillStyle = '#C9BBA0';
    ctx.fillRect(ax, ay + ah * 0.72, aw, ah * 0.28);
    // Obsidian noir & 24K gold sculptural bottle
    ctx.fillStyle = '#14110F';
    roundRect(ctx, ax + aw * 0.34, ay + ah * 0.28, aw * 0.32, ah * 0.48, 12);
    ctx.fill();
    ctx.fillStyle = '#DFB656';
    roundRect(ctx, ax + aw * 0.42, ay + ah * 0.16, aw * 0.16, ah * 0.14, 4);
    ctx.fill();
    ctx.fillStyle = '#F3EFE6';
    roundRect(ctx, ax + aw * 0.39, ay + ah * 0.42, aw * 0.22, ah * 0.18, 4);
    ctx.fill();
    ctx.fillStyle = '#161210';
    ctx.font = '600 16px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SOLIS', ax + aw * 0.5, ay + ah * 0.525);
    ctx.textAlign = 'left';
  } else if (channel.id === 'tiktok') {
    const g = ctx.createLinearGradient(ax, ay, ax, ay + ah);
    g.addColorStop(0, '#261F17');
    g.addColorStop(1, '#100D0B');
    ctx.fillStyle = g;
    ctx.fillRect(ax, ay, aw, ah);
    ctx.fillStyle = '#DFB656';
    ctx.beginPath();
    ctx.arc(ax + aw * 0.5, ay + ah * 0.45, 76, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14110F';
    ctx.beginPath();
    ctx.moveTo(ax + aw * 0.5 - 16, ay + ah * 0.45 - 24);
    ctx.lineTo(ax + aw * 0.5 + 26, ay + ah * 0.45);
    ctx.lineTo(ax + aw * 0.5 - 16, ay + ah * 0.45 + 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(243,239,230,0.22)';
    ctx.fillRect(ax + 24, ay + ah - 28, aw - 48, 4);
    ctx.fillStyle = '#EAC773';
    ctx.fillRect(ax + 24, ay + ah - 28, (aw - 48) * 0.72, 4);
    ctx.fillStyle = '#F3EFE6';
    ctx.font = '500 15px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('REEL · 0:20 · 4K', ax + 24, ay + 36);
  } else if (channel.id === 'linkedin') {
    ctx.fillStyle = '#14110F';
    ctx.fillRect(ax, ay, aw, ah);
    ctx.fillStyle = '#EAC773';
    ctx.font = '500 14px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('QUARTERLY BRIEF', ax + 26, ay + 40);
    ctx.fillStyle = '#F3EFE6';
    ctx.font = '600 38px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('CAC fell 34%', ax + 26, ay + 96);
    ctx.fillText('from organic', ax + 26, ay + 134);
    const bars = [82, 108, 128, 146, 178, 212];
    bars.forEach((bh, i) => {
      ctx.fillStyle = i === 5 ? '#DFB656' : '#3E362E';
      roundRect(ctx, ax + 26 + i * 62, ay + ah - 32 - bh, 42, bh, 6);
      ctx.fill();
    });
  } else if (channel.id === 'youtube') {
    const g = ctx.createLinearGradient(ax, ay, ax + aw, ay + ah);
    g.addColorStop(0, '#261F17');
    g.addColorStop(1, '#100D0B');
    ctx.fillStyle = g;
    ctx.fillRect(ax, ay, aw, ah);
    ctx.strokeStyle = 'rgba(234,199,115,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ax + aw * 0.5, ay + ah * 0.5, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#DFB656';
    ctx.beginPath();
    ctx.arc(ax + aw * 0.5, ay + ah * 0.5, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14110F';
    ctx.beginPath();
    ctx.moveTo(ax + aw * 0.5 - 10, ay + ah * 0.5 - 16);
    ctx.lineTo(ax + aw * 0.5 + 18, ay + ah * 0.5);
    ctx.lineTo(ax + aw * 0.5 - 10, ay + ah * 0.5 + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F3EFE6';
    ctx.font = '500 18px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('FILM · 10:12', ax + 28, ay + ah - 24);
  } else {
    ctx.fillStyle = '#EAE3D5';
    ctx.fillRect(ax, ay, aw, ah);
    ctx.fillStyle = '#785312';
    ctx.font = '500 14px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText('LAUNCH THREAD 01/05', ax + 28, ay + 44);
    ctx.fillStyle = '#161210';
    ctx.font = '600 40px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Ship calmer.', ax + 28, ay + 114);
    ctx.fillText('Measure true', ax + 28, ay + 156);
    ctx.fillText('revenue lift.', ax + 28, ay + 198);
    ctx.fillStyle = '#4B4239';
    ctx.font = '400 19px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('5 channels · 1 golden clock', ax + 28, ay + 258);
  }
  ctx.restore();

  // Editorial serif footer
  const ty = ay + ah + 48;
  ctx.fillStyle = darkCard ? '#F3EFE6' : '#161210';
  ctx.font = '600 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(channel.headline, 30, ty);

  ctx.fillStyle = darkCard ? '#9E9382' : '#685E53';
  ctx.font = '400 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(channel.format, 30, ty + 32);

  ctx.fillStyle = darkCard ? '#EAC773' : '#785312';
  ctx.font = '500 24px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(channel.metricValue, w - 30, ty + 32);
  ctx.textAlign = 'left';

  return makeTex(canvas, maxAniso);
}
