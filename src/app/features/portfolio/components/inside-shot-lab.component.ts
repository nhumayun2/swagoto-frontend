import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { ProjectItem } from '../../../core/models/portfolio.models';
import { MotionService } from '../../../core/services/motion.service';
import { onImageFallback } from '../../../core/utils/fallback-canvas';

@Component({
  selector: 'app-inside-shot-lab',
  standalone: true,
  template: `
    <section id="sec-03" class="relative py-24 sm:py-32 px-4 sm:px-8 max-w-[1440px] mx-auto border-t border-white/10">
      <div class="flex items-center justify-between text-xs font-mono-tech uppercase tracking-[0.2em] text-[#8c8881] mb-8">
        <span>Inside The Shot // Interactive Filmmaking Lab</span>
        <span class="text-[#f2efe9]">/03</span>
      </div>

      <div class="max-w-3xl space-y-4 mb-14 scroll-reveal">
        <h2 class="font-display text-4xl sm:text-6xl uppercase text-[#f2efe9]">
          How a 3D Scene <span class="text-[#e8a849]">Comes Alive.</span>
        </h2>
        <p class="text-sm sm:text-base text-[#c7c2b9] leading-relaxed">
          Peel back final Cycles renders to inspect raw Blender viewport passes, and operate a live 3D miniature camera &amp; lighting rig across two of Swagoto's signature scenes.
        </p>
      </div>

      <!-- 03A: INTERACTIVE RENDER PASS BREAKDOWN WIPE -->
      <div class="scroll-reveal rounded-2xl border border-white/15 bg-[#0b0b0d] p-4 sm:p-6 mb-14 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div class="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#e8a849]">03A // Render Pass Breakdown</div>
            <h3 class="font-display text-2xl sm:text-3xl uppercase text-[#f2efe9] mt-1">Viewport Pass vs. Final Composite</h3>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center gap-1.5 bg-[#060607] p-1 rounded-full border border-white/15">
              @for (proj of wipeFilms(); track proj.id; let i = $index) {
                <button
                  type="button"
                  (click)="selectWipeFilm(i)"
                  class="px-3 py-1 rounded-full text-[11px] font-mono-tech uppercase transition-colors"
                  [class.bg-[#f2efe9]]="wipeFilmIdx() === i"
                  [class.text-[#060607]]="wipeFilmIdx() === i"
                  [class.font-bold]="wipeFilmIdx() === i"
                  [class.text-[#c7c2b9]]="wipeFilmIdx() !== i"
                >
                  {{ proj.title }}
                </button>
              }
            </div>

            <div class="flex items-center gap-1.5 bg-[#060607] p-1 rounded-full border border-white/15">
              @for (mode of passModes; track mode.key) {
                <button
                  type="button"
                  (click)="selectPassMode(mode.key)"
                  class="px-3 py-1 rounded-full text-[11px] font-mono-tech uppercase transition-colors"
                  [class.bg-[#e8a849]]="passMode() === mode.key"
                  [class.text-[#060607]]="passMode() === mode.key"
                  [class.font-bold]="passMode() === mode.key"
                  [class.text-[#c7c2b9]]="passMode() !== mode.key"
                >
                  {{ mode.label }}
                </button>
              }
            </div>
          </div>
        </div>

        @if (activeWipeFilm(); as film) {
          <div
            #wipeStage
            data-cursor="WIPE"
            (pointerdown)="startWipeDrag($event)"
            (pointermove)="moveWipeDrag($event)"
            (pointerup)="stopWipeDrag()"
            (pointercancel)="stopWipeDrag()"
            class="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-xl overflow-hidden border border-white/15 bg-black select-none cursor-ew-resize"
          >
            <img
              [src]="film.images[0] || ''"
              [alt]="film.title + ' final composite'"
              (error)="handleImgError($event, film.themeKey, film.title)"
              class="absolute inset-0 w-full h-full object-cover"
            />
            <span class="absolute top-3 right-3 px-2.5 py-1 rounded bg-black/75 border border-white/15 text-[10px] font-mono-tech uppercase tracking-widest text-[#e8a849] z-10 pointer-events-none">
              Final Composite
            </span>

            <div class="absolute inset-0 overflow-hidden" [style.clip-path]="'inset(0 ' + (100 - wipePct()) + '% 0 0)'">
              <img
                [src]="film.images[0] || ''"
                [alt]="film.title + ' viewport pass'"
                (error)="handleImgError($event, film.themeKey, film.title)"
                class="absolute inset-0 w-full h-full object-cover"
                [class.pass-wireframe]="passMode() === 'wireframe'"
                [class.pass-clay]="passMode() === 'clay'"
                [class.pass-toon]="passMode() === 'toon'"
              />
              <canvas #wipeOverlayCanvas aria-hidden="true" class="absolute inset-0 w-full h-full pointer-events-none"></canvas>
              <span class="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/80 border border-[#e8a849]/40 text-[10px] font-mono-tech uppercase tracking-widest text-[#f2efe9] z-10 pointer-events-none">
                Viewport: {{ passModeLabel() }} ({{ film.title }})
              </span>
            </div>

            <div
              aria-hidden="true"
              class="absolute top-0 bottom-0 w-0.5 bg-[#e8a849] shadow-[0_0_16px_rgba(232,168,73,0.9)] z-20 pointer-events-none"
              [style.left.%]="wipePct()"
            >
              <span class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#e8a849] text-[#060607] font-mono-tech text-xs font-bold flex items-center justify-center shadow-lg border-2 border-[#060607]">
                &harr;
              </span>
            </div>
          </div>
        }

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <div class="flex items-center gap-3 flex-1 max-w-md">
            <label for="pass-slider" class="text-[11px] font-mono-tech uppercase tracking-wider text-[#8c8881] shrink-0">Wipe Split</label>
            <input
              id="pass-slider"
              type="range"
              min="0"
              max="100"
              [value]="wipePct()"
              (input)="onRangeWipe($event)"
              aria-label="Compare 3D viewport render pass against final composite"
              class="w-full accent-[#e8a849]"
            />
            <span class="text-xs font-mono-tech text-[#e8a849] w-10 text-right tabular-nums">{{ wipePctRounded() }}%</span>
          </div>
          <div class="text-[11px] font-mono-tech uppercase tracking-wider text-[#8c8881]">
            Passes: <span class="text-[#f2efe9]">Mesh + Normals + Volumetric Fog + Bloom</span>
          </div>
        </div>
      </div>

      <!-- 03B: INTERACTIVE 3D DIRECTOR'S MINIATURE STAGE -->
      <div class="scroll-reveal rounded-2xl border border-white/15 bg-[#0b0b0d] p-4 sm:p-6">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div class="lg:col-span-8 relative">
            <div class="flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8c8881] mb-2">
              <span class="text-[#e8a849]">03B // Interactive 3D Director's Miniature Diorama</span>
              <span class="text-[#f2efe9]">{{ focal() }}MM &bull; KEY {{ lightDeg() >= 0 ? '+' : '' }}{{ lightDeg() }}&deg; &bull; {{ stageShade().toUpperCase() }}</span>
            </div>
            <div class="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-white/15 bg-[#050506]">
              <canvas
                #directorStageCanvas
                data-cursor="ORBIT 3D"
                (pointerdown)="startOrbit($event)"
                (pointermove)="moveOrbit($event)"
                (pointerup)="stopOrbit()"
                (pointercancel)="stopOrbit()"
                class="w-full h-full block cursor-grab active:cursor-grabbing"
              ></canvas>
              <div class="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-widest text-[#8c8881]">
                <span>Drag inside viewport to pan camera</span>
                <span class="text-[#e8a849]">
                  {{ stageScene() === 'station' ? 'Scene: Indefinite Wait Station' : 'Scene: Shadhinota (Dhaka Glitch)' }}
                </span>
              </div>
            </div>
          </div>

          <div class="lg:col-span-4 space-y-5 bg-[#060607] rounded-xl border border-white/10 p-5">
            <div>
              <div class="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8c8881] mb-2">Select Diorama Scene</div>
              <div class="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  (click)="stageScene.set('station')"
                  class="px-3.5 py-2 rounded-lg text-left text-xs font-mono-tech uppercase tracking-wider transition-colors"
                  [class.bg-[#e8a849]]="stageScene() === 'station'"
                  [class.text-[#060607]]="stageScene() === 'station'"
                  [class.font-bold]="stageScene() === 'station'"
                  [class.border]="stageScene() !== 'station'"
                  [class.border-white/15]="stageScene() !== 'station'"
                  [class.text-[#c7c2b9]]="stageScene() !== 'station'"
                >
                  01. Indefinite Wait (Station)
                </button>
                <button
                  type="button"
                  (click)="stageScene.set('shadhinota')"
                  class="px-3.5 py-2 rounded-lg text-left text-xs font-mono-tech uppercase tracking-wider transition-colors"
                  [class.bg-[#e8a849]]="stageScene() === 'shadhinota'"
                  [class.text-[#060607]]="stageScene() === 'shadhinota'"
                  [class.font-bold]="stageScene() === 'shadhinota'"
                  [class.border]="stageScene() !== 'shadhinota'"
                  [class.border-white/15]="stageScene() !== 'shadhinota'"
                  [class.text-[#c7c2b9]]="stageScene() !== 'shadhinota'"
                >
                  02. Shadhinota (Dhaka Glitch)
                </button>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-[11px] font-mono-tech uppercase">
                <label for="stage-focal" class="text-[#8c8881]">Camera Lens Focal</label>
                <span class="text-[#f2efe9]">{{ focal() }}mm</span>
              </div>
              <input id="stage-focal" type="range" min="24" max="85" [value]="focal()" (input)="onFocal($event)" class="w-full accent-[#e8a849]" />
            </div>

            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-[11px] font-mono-tech uppercase">
                <label for="stage-light" class="text-[#8c8881]">Key Light Angle</label>
                <span class="text-[#f2efe9]">{{ lightDeg() >= 0 ? '+' : '' }}{{ lightDeg() }}&deg;</span>
              </div>
              <input id="stage-light" type="range" min="-60" max="60" [value]="lightDeg()" (input)="onLight($event)" class="w-full accent-[#e8a849]" />
            </div>

            <div>
              <div class="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8c8881] mb-2">Viewport Shading</div>
              <div class="grid grid-cols-3 gap-1.5">
                @for (sh of shadeModes; track sh.key) {
                  <button
                    type="button"
                    (click)="stageShade.set(sh.key)"
                    class="px-2 py-1.5 rounded-md text-[10px] font-mono-tech uppercase transition-colors"
                    [class.bg-[#f2efe9]]="stageShade() === sh.key"
                    [class.text-[#060607]]="stageShade() === sh.key"
                    [class.font-bold]="stageShade() === sh.key"
                    [class.border]="stageShade() !== sh.key"
                    [class.border-white/15]="stageShade() !== sh.key"
                    [class.text-[#c7c2b9]]="stageShade() !== sh.key"
                  >
                    {{ sh.label }}
                  </button>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class InsideShotLabComponent implements AfterViewInit {
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('wipeStage') wipeStage?: ElementRef<HTMLDivElement>;
  @ViewChild('wipeOverlayCanvas') wipeOverlayCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('directorStageCanvas') directorStageCanvas?: ElementRef<HTMLCanvasElement>;

  readonly projects = input.required<ProjectItem[]>();

  readonly wipeFilmIdx = signal(0);
  readonly passMode = signal<'wireframe' | 'clay' | 'toon'>('wireframe');
  readonly wipePct = signal(50);

  readonly stageScene = signal<'station' | 'shadhinota'>('station');
  readonly stageShade = signal<'volumetric' | 'wireframe' | 'toon'>('volumetric');
  readonly focal = signal(42);
  readonly lightDeg = signal(12);

  readonly passModes: Array<{ key: 'wireframe' | 'clay' | 'toon'; label: string }> = [
    { key: 'wireframe', label: 'Wireframe' },
    { key: 'clay', label: 'Clay / AO' },
    { key: 'toon', label: 'Toon / Line Art' },
  ];

  readonly shadeModes: Array<{ key: 'volumetric' | 'wireframe' | 'toon'; label: string }> = [
    { key: 'volumetric', label: 'Volumetric' },
    { key: 'wireframe', label: 'Wireframe' },
    { key: 'toon', label: 'Cel Toon' },
  ];

  readonly wipeFilms = computed(() => {
    const list = this.projects();
    const picks = [list[0], list[1], list[4]].filter((x): x is ProjectItem => !!x);
    return picks.length > 0 ? picks : list.slice(0, 3);
  });

  readonly activeWipeFilm = computed(() => {
    const list = this.wipeFilms();
    return list[this.wipeFilmIdx()] ?? list[0] ?? null;
  });

  readonly wipePctRounded = computed(() => Math.round(this.wipePct()));

  readonly passModeLabel = computed(() => {
    const m = this.passMode();
    return m === 'wireframe' ? 'Wireframe Mesh' : m === 'clay' ? 'Clay / AO Matcap' : 'Toon & Grease Pencil';
  });

  private draggingWipe = false;
  private draggingOrbit = false;
  private lastOrbitX = 0;
  private lastOrbitY = 0;
  private camPanX = 0;
  private camPanY = 0;

  selectWipeFilm(idx: number): void {
    this.wipeFilmIdx.set(idx);
    setTimeout(() => this.drawWipeOverlay(), 0);
  }

  selectPassMode(mode: 'wireframe' | 'clay' | 'toon'): void {
    this.passMode.set(mode);
    setTimeout(() => this.drawWipeOverlay(), 0);
  }

  onRangeWipe(event: Event): void {
    this.wipePct.set(Number((event.target as HTMLInputElement).value));
  }

  startWipeDrag(event: PointerEvent): void {
    this.draggingWipe = true;
    this.wipeStage?.nativeElement.setPointerCapture(event.pointerId);
    this.updateWipeFromPointer(event);
  }

  moveWipeDrag(event: PointerEvent): void {
    if (this.draggingWipe) this.updateWipeFromPointer(event);
  }

  stopWipeDrag(): void {
    this.draggingWipe = false;
  }

  private updateWipeFromPointer(event: PointerEvent): void {
    const el = this.wipeStage?.nativeElement;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const pct = ((event.clientX - r.left) / Math.max(r.width, 1)) * 100;
    this.wipePct.set(Math.max(0, Math.min(100, pct)));
  }

  onFocal(event: Event): void {
    this.focal.set(Number((event.target as HTMLInputElement).value));
  }

  onLight(event: Event): void {
    this.lightDeg.set(Number((event.target as HTMLInputElement).value));
  }

  startOrbit(event: PointerEvent): void {
    this.draggingOrbit = true;
    this.lastOrbitX = event.clientX;
    this.lastOrbitY = event.clientY;
    this.directorStageCanvas?.nativeElement.setPointerCapture(event.pointerId);
  }

  moveOrbit(event: PointerEvent): void {
    if (!this.draggingOrbit) return;
    this.camPanX = Math.max(-1.6, Math.min(1.6, this.camPanX + (event.clientX - this.lastOrbitX) * 0.008));
    this.camPanY = Math.max(-0.8, Math.min(0.8, this.camPanY + (event.clientY - this.lastOrbitY) * 0.006));
    this.lastOrbitX = event.clientX;
    this.lastOrbitY = event.clientY;
  }

  stopOrbit(): void {
    this.draggingOrbit = false;
  }

  handleImgError(event: Event, theme: string, title: string): void {
    onImageFallback(event, theme, title);
  }

  private drawWipeOverlay(): void {
    const canvas = this.wipeOverlayCanvas?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = (canvas.width = Math.max(480, Math.floor(rect.width || 960)));
    const h = (canvas.height = Math.max(240, Math.floor(rect.height || 420)));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    const mode = this.passMode();
    if (mode === 'wireframe') {
      ctx.strokeStyle = 'rgba(232, 168, 73, 0.55)';
      ctx.lineWidth = 1;
      const cols = 14;
      const rows = 8;
      const vpX = w * 0.5;
      const vpY = h * 0.42;
      for (let c = 0; c <= cols; c++) {
        const x = (c / cols) * w;
        ctx.beginPath();
        ctx.moveTo(vpX + (x - vpX) * 0.28, vpY - h * 0.35);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let r = 0; r <= rows; r++) {
        const y = (r / rows) * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#e8a849';
      for (let c = 1; c < cols; c += 2) {
        for (let r = 1; r < rows; r += 2) {
          ctx.fillRect((c / cols) * w - 2, (r / rows) * h - 2, 4, 4);
        }
      }
    } else if (mode === 'clay') {
      const ao = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.15, w * 0.5, h * 0.5, w * 0.65);
      ao.addColorStop(0, 'rgba(242,239,233,0.04)');
      ao.addColorStop(1, 'rgba(0,0,0,0.52)');
      ctx.fillStyle = ao;
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.strokeStyle = 'rgba(6, 6, 7, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.strokeStyle = 'rgba(232, 168, 73, 0.4)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * 0.28, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ngAfterViewInit(): void {
    this.drawWipeOverlay();
    const canvas = this.directorStageCanvas?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      this.drawWipeOverlay();
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(360, Math.floor(r.width));
      canvas.height = Math.max(220, Math.floor(r.height));
    };
    resize();
    window.addEventListener('resize', resize);

    let simTime = 0;
    let rafId = 0;

    const project = (x: number, y: number, z: number, w: number, h: number, fovScale: number) => {
      const dz = Math.max(0.6, z);
      const s = (fovScale / dz) * Math.min(w, h);
      return [w * 0.5 + (x - this.camPanX) * s, h * 0.52 + (y - this.camPanY) * s, s];
    };

    const tick = () => {
      if (!this.motion.motionPaused()) simTime += 0.016;
      const w = canvas.width;
      const h = canvas.height;
      const fovScale = this.focal() / 38;
      const lDeg = this.lightDeg();
      const shade = this.stageShade();
      const isWire = shade === 'wireframe';
      const isToon = shade === 'toon';
      const scene = this.stageScene();

      ctx.fillStyle = isToon ? '#12100d' : '#050608';
      ctx.fillRect(0, 0, w, h);

      if (!isWire) {
        const sky = ctx.createLinearGradient(0, 0, 0, h * 0.7);
        sky.addColorStop(0, scene === 'station' ? '#0b1014' : '#12080c');
        sky.addColorStop(1, '#050608');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
      }

      if (scene === 'station') {
        ctx.strokeStyle = isWire ? '#4ade80' : '#8c8881';
        ctx.lineWidth = isWire ? 1.1 : 2;
        [-0.45, 0.15].forEach((rx) => {
          const p1 = project(rx, 0.75, 1.2, w, h, fovScale);
          const p2 = project(rx, 0.75, 12.0, w, h, fovScale);
          ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
        });
        for (let z = 1.4; z < 11.5; z += 0.65) {
          const a = project(-0.6, 0.75, z, w, h, fovScale);
          const b = project(0.3, 0.75, z, w, h, fovScale);
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
        const plNear = project(0.42, 0.55, 1.2, w, h, fovScale);
        const plFar = project(0.42, 0.55, 12.0, w, h, fovScale);
        const plEdgeR = project(2.8, 0.55, 1.2, w, h, fovScale);
        ctx.fillStyle = isWire ? 'rgba(74,222,128,0.06)' : isToon ? '#231f1a' : '#121316';
        ctx.beginPath();
        ctx.moveTo(plNear[0], plNear[1]);
        ctx.lineTo(plFar[0], plFar[1]);
        ctx.lineTo(w, plFar[1]);
        ctx.lineTo(plEdgeR[0], plEdgeR[1]);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = isWire ? '#4ade80' : '#e8a849';
        ctx.stroke();

        const trainPhase = (simTime * 1.4) % 3.2;
        for (let c = -1; c < 4; c++) {
          const zStart = 1.4 + c * 3.2 + trainPhase;
          const zEnd = zStart + 2.5;
          if (zEnd < 1.2 || zStart > 12) continue;
          const zs = Math.max(1.2, zStart);
          const ze = Math.min(12, zEnd);
          const tl = project(-0.7, -0.35, zs, w, h, fovScale);
          const tr = project(0.15, -0.35, zs, w, h, fovScale);
          const br = project(0.15, 0.65, zs, w, h, fovScale);
          const trf = project(0.15, -0.35, ze, w, h, fovScale);
          const brf = project(0.15, 0.65, ze, w, h, fovScale);
          ctx.fillStyle = isWire ? 'rgba(74,222,128,0.08)' : isToon ? '#2c343d' : '#161a20';
          ctx.strokeStyle = isWire ? '#4ade80' : '#4b5563';
          ctx.beginPath();
          ctx.moveTo(tr[0], tr[1]); ctx.lineTo(trf[0], trf[1]);
          ctx.lineTo(brf[0], brf[1]); ctx.lineTo(br[0], br[1]);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (!isWire) {
            const win1 = project(0.16, -0.1, (zs + ze) * 0.5, w, h, fovScale);
            ctx.fillStyle = 'rgba(232, 168, 73, 0.55)';
            ctx.fillRect(win1[0] - 10, win1[1] - 6, 20, 12);
          }
          ctx.strokeRect(tl[0], tl[1], tr[0] - tl[0], br[1] - tl[1]);
        }

        const manFoot = project(0.95, 0.55, 3.2, w, h, fovScale);
        const manHead = project(0.95, -0.05, 3.2, w, h, fovScale);
        const mh = manFoot[1] - manHead[1];
        ctx.fillStyle = isWire ? 'transparent' : '#08080a';
        ctx.strokeStyle = isWire ? '#e8a849' : '#f2efe9';
        ctx.fillRect(manFoot[0] - mh * 0.14, manHead[1] + mh * 0.22, mh * 0.28, mh * 0.78);
        ctx.strokeRect(manFoot[0] - mh * 0.14, manHead[1] + mh * 0.22, mh * 0.28, mh * 0.78);
        ctx.beginPath();
        ctx.arc(manHead[0], manHead[1] + mh * 0.12, mh * 0.11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const lampTop = project(1.1, -0.85, 3.1, w, h, fovScale);
        const shiftX = (lDeg / 60) * w * 0.28;
        if (!isWire) {
          const cone = ctx.createRadialGradient(lampTop[0], lampTop[1], 8, lampTop[0] + shiftX, h * 0.85, w * 0.36);
          cone.addColorStop(0, isToon ? 'rgba(232,168,73,0.45)' : 'rgba(232,168,73,0.34)');
          cone.addColorStop(1, 'rgba(232,168,73,0)');
          ctx.fillStyle = cone;
          ctx.beginPath();
          ctx.moveTo(lampTop[0], lampTop[1]);
          ctx.lineTo(lampTop[0] + shiftX - w * 0.26, h);
          ctx.lineTo(lampTop[0] + shiftX + w * 0.26, h);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        const roadY = 0.72;
        const pL1 = project(-1.6, roadY, 1.2, w, h, fovScale);
        const pL2 = project(-0.4, roadY, 11.0, w, h, fovScale);
        const pR2 = project(0.4, roadY, 11.0, w, h, fovScale);
        const pR1 = project(1.6, roadY, 1.2, w, h, fovScale);

        ctx.fillStyle = isWire ? 'rgba(74,222,128,0.05)' : '#090b10';
        ctx.strokeStyle = isWire ? '#4ade80' : '#334155';
        ctx.beginPath();
        ctx.moveTo(pL1[0], pL1[1]); ctx.lineTo(pL2[0], pL2[1]);
        ctx.lineTo(pR2[0], pR2[1]); ctx.lineTo(pR1[0], pR1[1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        for (let z = 1.8; z <= 8.4; z += 2.2) {
          const b1 = project(-1.4, -0.7, z, w, h, fovScale);
          const b2 = project(-1.4, roadY, z, w, h, fovScale);
          const b3 = project(-0.7, roadY, z + 1.5, w, h, fovScale);
          const b4 = project(-0.7, -0.7, z + 1.5, w, h, fovScale);
          ctx.fillStyle = isWire ? 'rgba(74,222,128,0.06)' : '#111319';
          ctx.strokeStyle = isWire ? '#4ade80' : '#475569';
          ctx.beginPath();
          ctx.moveTo(b1[0], b1[1]); ctx.lineTo(b4[0], b4[1]);
          ctx.lineTo(b3[0], b3[1]); ctx.lineTo(b2[0], b2[1]);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        const isGlitch = Math.sin(simTime * 2.1) > 0.45;
        const signColor = isGlitch ? '#e63946' : '#22d3ee';
        const signPos = project(0.75, -0.15, 2.7, w, h, fovScale);
        const sw = Math.max(96, signPos[2] * 0.65);
        const sh = sw * 0.48;

        if (!isWire) {
          const reflPos = project(0.55 + (lDeg / 60) * 0.45, roadY + 0.04, 2.7, w, h, fovScale);
          const rg = ctx.createRadialGradient(reflPos[0], reflPos[1], 6, reflPos[0], reflPos[1], sw * 0.9);
          rg.addColorStop(0, isGlitch ? 'rgba(230,57,70,0.42)' : 'rgba(34,211,238,0.38)');
          rg.addColorStop(1, 'transparent');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.ellipse(reflPos[0], reflPos[1], sw * 0.8, sh * 0.35, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = isWire ? 'rgba(74,222,128,0.1)' : '#07090d';
        ctx.strokeStyle = isWire ? '#4ade80' : signColor;
        ctx.lineWidth = 2;
        ctx.fillRect(signPos[0] - sw / 2, signPos[1] - sh / 2, sw, sh);
        ctx.strokeRect(signPos[0] - sw / 2, signPos[1] - sh / 2, sw, sh);

        ctx.fillStyle = isWire ? '#4ade80' : signColor;
        ctx.font = `800 ${Math.round(sw * 0.16)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(isGlitch ? 'অধীনতা' : 'স্বাধীনতা', signPos[0], signPos[1] + 2);
        ctx.font = `600 ${Math.max(9, Math.round(sw * 0.085))}px monospace`;
        ctx.fillStyle = '#f2efe9';
        ctx.fillText(isGlitch ? 'ODHINOTA (GLITCH)' : 'SHADHINOTA', signPos[0], signPos[1] + sh * 0.28);
        ctx.textAlign = 'left';
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    });
  }
}
