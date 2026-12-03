export function drawCinemaFallback(canvas: HTMLCanvasElement, theme: string, title: string): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = (canvas.width = 960);
  const h = (canvas.height = 540);
  const palettes: Record<string, [string, string, string]> = {
    dhaka: ['#08090d', '#e63946', '#e8a849'],
    one: ['#120608', '#dc2626', '#f2efe9'],
    train: ['#0a0a0c', '#e8a849', '#64748b'],
    mouse: ['#090b10', '#60a5fa', '#e8a849'],
    ghibli: ['#14120c', '#eab308', '#86efac'],
    shadhinota: ['#090a0f', '#e63946', '#e8a849'],
    stairway: ['#140f0a', '#e8a849', '#fde68a'],
    robot: ['#0b0d0c', '#e8a849', '#94a3b8'],
    space: ['#090a14', '#818cf8', '#f472b6'],
    flowerbot: ['#0b120e', '#4ade80', '#e8a849'],
    showreel: ['#060607', '#e8a849', '#e63946'],
  };
  const [bg, c1, c2] = palettes[theme] || palettes['showreel'];
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, bg);
  g.addColorStop(1, '#040405');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const rg = ctx.createRadialGradient(w * 0.52, h * 0.44, 20, w * 0.52, h * 0.44, 380);
  rg.addColorStop(0, c1 + '44');
  rg.addColorStop(0.55, c2 + '18');
  rg.addColorStop(1, 'transparent');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#030304';
  ctx.fillRect(0, 0, w, 44);
  ctx.fillRect(0, h - 44, w, 44);

  ctx.fillStyle = 'rgba(242,239,233,0.9)';
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText((title || '3D FILM FRAME').toUpperCase(), 48, h - 92);
  ctx.fillStyle = c1;
  ctx.font = '600 15px monospace';
  ctx.fillText('DIRECTED BY SWAGOTO MAHBUB // 24 FPS', 48, h - 62);
}

export function onImageFallback(event: Event, theme: string, title: string): void {
  const img = event.target as HTMLImageElement | null;
  if (!img || img.dataset['fallbackApplied']) return;
  img.dataset['fallbackApplied'] = '1';
  const canvas = document.createElement('canvas');
  canvas.className = img.className;
  canvas.setAttribute('aria-label', img.alt || title);
  drawCinemaFallback(canvas, theme, title);
  img.replaceWith(canvas);
}

export function applyDialogLightDismissFallback(dlg: HTMLDialogElement): void {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const outside = (e: PointerEvent) => {
    const r = dlg.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dlg.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e);
  });
  dlg.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e)) {
      dlg.close();
    }
  });
}
