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
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { StoryboardAct } from '../../../core/models/portfolio.models';
import { MotionService } from '../../../core/services/motion.service';

const ILLUSTRATIONS: Record<string, string> = {
  modeling: '<svg viewBox="0 0 320 120" class="w-full h-full" fill="none" stroke="#e8a849" stroke-width="1.4"><rect x="14" y="14" width="292" height="92" rx="4" stroke="rgba(242,239,233,0.18)"/><line x1="14" y1="82" x2="306" y2="82" stroke="rgba(242,239,233,0.22)"/><line x1="160" y1="54" x2="40" y2="106" stroke-dasharray="3 3"/><line x1="160" y1="54" x2="280" y2="106" stroke-dasharray="3 3"/><rect x="64" y="42" width="44" height="40" stroke="#f2efe9"/><rect x="196" y="30" width="54" height="52" stroke="#e8a849"/><circle cx="160" cy="54" r="4" fill="#e63946" stroke="none"/><text x="24" y="30" fill="#8c8881" stroke="none" font-size="9" font-family="monospace">SHOT 01 // DHAKA_STREET.BLEND</text></svg>',
  rigging: '<svg viewBox="0 0 320 120" class="w-full h-full" fill="none" stroke="#f2efe9" stroke-width="1.6"><g opacity="0.28"><circle cx="70" cy="36" r="7"/><line x1="70" y1="43" x2="70" y2="74"/><line x1="70" y1="74" x2="58" y2="102"/><line x1="70" y1="74" x2="82" y2="102"/></g><g opacity="0.6"><circle cx="135" cy="34" r="7"/><line x1="135" y1="41" x2="135" y2="72"/><line x1="135" y1="72" x2="122" y2="100"/><line x1="135" y1="72" x2="150" y2="96"/></g><g stroke="#e8a849"><circle cx="205" cy="32" r="8"/><line x1="205" y1="40" x2="205" y2="72"/><line x1="205" y1="50" x2="184" y2="62"/><line x1="205" y1="50" x2="226" y2="56"/><line x1="205" y1="72" x2="192" y2="102"/><line x1="205" y1="72" x2="224" y2="98"/></g><path d="M40 94 Q150 20 285 48" stroke="#e63946" stroke-dasharray="4 4" stroke-width="1.4"/></svg>',
  lighting: '<svg viewBox="0 0 320 120" class="w-full h-full" fill="none"><polygon points="60,16 140,104 20,104" fill="rgba(232,168,73,0.16)" stroke="#e8a849" stroke-width="1.2" stroke-dasharray="3 3"/><circle cx="80" cy="76" r="18" stroke="#f2efe9" stroke-width="1.6"/><circle cx="220" cy="60" r="28" stroke="#f2efe9" stroke-width="2"/><path d="M220,32 A28,28 0 0,1 220,88 Z" fill="rgba(232,168,73,0.4)"/><text x="176" y="106" fill="#8c8881" font-size="9" font-family="monospace">TOON BANDS + VOLUMETRICS</text></svg>',
  compositing: '<svg viewBox="0 0 320 120" class="w-full h-full" fill="none"><rect x="20" y="18" width="280" height="22" rx="4" fill="rgba(232,168,73,0.14)" stroke="#e8a849" stroke-width="1.2"/><rect x="44" y="46" width="160" height="18" rx="3" fill="rgba(230,57,70,0.22)" stroke="#e63946" stroke-width="1.2"/><polyline points="20,90 54,90 66,72 78,104 92,76 106,98 122,82 138,94 156,90 300,90" stroke="#f2efe9" stroke-width="1.5"/><line x1="168" y1="12" x2="168" y2="110" stroke="#e63946" stroke-width="1.5"/></svg>',
};

const CURVE_PRESETS: Record<string, { title: string; desc: string; fn: (t: number) => number }> = {
  linear: {
    title: 'Linear Interpolation (Mechanical)',
    desc: 'Constant velocity with zero easing. Ideal for robotic pistons or endless passing trains — feels unnatural for living characters.',
    fn: (t) => t,
  },
  ease: {
    title: 'Ease In-Out (Cinema Dolly)',
    desc: 'Smooth S-curve interpolation gives camera dollies and character turns natural weight — accelerating gently out of rest and settling softly.',
    fn: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  },
  overshoot: {
    title: 'Anticipation & Overshoot',
    desc: 'Pulls back slightly before launching forward and settling past the target — the secret behind snappy cartoon physics and commercial reveals.',
    fn: (t) => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
  },
  twos: {
    title: 'Animated On Twos (12 FPS Anime)',
    desc: 'Holds every pose for 2 frames at 24fps (12 distinct poses/sec), delivering the crisp tactile rhythm seen in Ghibli films and stylized 3D shorts.',
    fn: (t) => {
      const s = Math.floor(t * 10) / 10;
      return s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2;
    },
  },
};

@Component({
  selector: 'app-storyboard-lab',
  standalone: true,
  template: `
    <div class="relative w-full overflow-hidden leading-none pointer-events-none" aria-hidden="true">
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" class="w-full h-12 sm:h-20 block">
        <path d="M0,90 L0,45 Q360,-10 720,45 T1440,34 L1440,90 Z" fill="#100e0c"></path>
      </svg>
    </div>

    <section id="sec-05" class="relative bg-[#100e0c] py-20 sm:py-28 px-4 sm:px-8 border-b border-white/10">
      <div class="max-w-[1440px] mx-auto">
        <div class="flex items-center justify-between text-xs font-mono-tech uppercase tracking-[0.2em] text-[#8c8881] mb-10">
          <span>Director's Storyboard &amp; Animation Timing</span>
          <span class="text-[#f2efe9]">/05</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
          <div class="lg:col-span-5 space-y-6 scroll-reveal">
            <h2 class="font-display text-4xl sm:text-6xl uppercase text-[#f2efe9]">
              Keyframe to <span class="text-[#e8a849]">Final Cut.</span>
            </h2>
            <p class="text-sm sm:text-base text-[#c7c2b9] leading-relaxed">
              Almost every prop, street, rig, and frame across Swagoto's filmography is self-built from scratch. Scrub through the production acts along the camera pan arc.
            </p>

            <div class="relative pt-2">
              <svg viewBox="0 0 360 95" class="w-full max-w-sm overflow-visible" aria-hidden="true">
                <path d="M 24 72 Q 180 6 336 72" fill="none" stroke="rgba(242,239,233,0.18)" stroke-width="2" stroke-dasharray="5 5" />
                <path d="M 24 72 Q 180 6 336 72" fill="none" stroke="#e8a849" stroke-width="2" stroke-opacity="0.65" />
              </svg>
              <div class="grid grid-cols-4 gap-2 max-w-sm -mt-10 relative z-10">
                @for (act of acts(); track act.id; let i = $index) {
                  <button type="button" (click)="selectAct(i)" class="flex flex-col items-center gap-1.5 group">
                    <span
                      class="w-10 h-10 rounded-full border-2 font-mono-tech text-xs font-bold flex items-center justify-center transition-transform group-hover:scale-110"
                      [class.bg-[#e8a849]]="activeIdx() === i"
                      [class.border-[#e8a849]]="activeIdx() === i"
                      [class.text-[#060607]]="activeIdx() === i"
                      [class.bg-[#181411]]="activeIdx() !== i"
                      [class.border-white/30]="activeIdx() !== i"
                      [class.text-[#f2efe9]]="activeIdx() !== i"
                    >
                      0{{ i + 1 }}
                    </span>
                    <span
                      class="text-[10px] font-mono-tech uppercase tracking-wider"
                      [class.text-[#f2efe9]]="activeIdx() === i"
                      [class.text-[#8c8881]]="activeIdx() !== i"
                    >
                      {{ act.shortLabel }}
                    </span>
                  </button>
                }
              </div>
            </div>

            <div class="flex items-center gap-3 pt-2">
              <button
                type="button"
                (click)="selectAct(activeIdx() - 1)"
                class="px-4 py-2 rounded-full border border-white/20 text-xs font-mono-tech uppercase tracking-wider hover:border-[#e8a849] hover:text-[#e8a849] transition-colors"
              >
                &larr; Prev Act
              </button>
              <button
                type="button"
                (click)="selectAct(activeIdx() + 1)"
                class="px-4 py-2 rounded-full border border-white/20 text-xs font-mono-tech uppercase tracking-wider hover:border-[#e8a849] hover:text-[#e8a849] transition-colors"
              >
                Next Act &rarr;
              </button>
            </div>
          </div>

          @if (activeAct(); as act) {
            <div class="lg:col-span-7 flex justify-center">
              <div
                data-cursor="TILT"
                (pointermove)="tiltCard($event)"
                (pointerleave)="resetCard($event)"
                style="transform: perspective(900px) rotate(-1.5deg);"
                class="w-full max-w-xl relative transition-transform duration-450 ease-[cubic-bezier(0.16,1,0.3,1)]"
              >
                <div class="inline-flex items-center gap-2 px-5 py-2 rounded-t-xl bg-[#e8a849] text-[#060607] font-mono-tech text-xs font-bold uppercase tracking-widest ml-6">
                  <span class="w-2 h-2 rounded-full bg-[#e63946]"></span>
                  <span>{{ act.badgeText }}</span>
                </div>
                <div class="rounded-2xl rounded-tl-none border border-white/15 bg-[#171411] p-6 sm:p-9 shadow-[0_30px_80px_rgba(0,0,0,0.65)] space-y-5">
                  <div class="flex items-start justify-between gap-4">
                    <h3 class="font-display text-3xl sm:text-4xl uppercase text-[#f2efe9]">{{ act.title }}</h3>
                    <span class="font-mono-tech text-3xl font-bold text-[#e8a849]">{{ act.actNumber }}</span>
                  </div>
                  <p class="text-sm sm:text-base text-[#d2ccc2] leading-relaxed">{{ act.description }}</p>
                  <div class="aspect-[16/7] rounded-xl border border-white/10 bg-[#0b0908] flex items-center justify-center overflow-hidden p-3" [innerHTML]="illustrationHtml(act.illustrationKey)"></div>
                  <div class="flex flex-wrap gap-2">
                    @for (tool of act.tools; track $index) {
                      <span class="px-3 py-1 rounded-full border border-white/15 bg-white/5 text-xs font-mono-tech text-[#d2ccc2]">{{ tool }}</span>
                    }
                  </div>
                </div>
              </div>
            </div>
          }
        </div>

        <!-- 05B: 2D BLENDER GRAPH EDITOR & TIMING CURVE LAB -->
        <div class="scroll-reveal rounded-2xl border border-white/15 bg-[#161310] p-5 sm:p-7 space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <div class="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#e8a849]">05B // 2D Animation Principle Explainer</div>
              <h3 class="font-display text-2xl sm:text-3xl uppercase text-[#f2efe9] mt-1">Blender Graph Editor &amp; Timing Lab</h3>
            </div>
            <div class="flex flex-wrap gap-2">
              @for (c of curveKeys; track c.key) {
                <button
                  type="button"
                  (click)="activeCurve.set(c.key)"
                  class="px-3.5 py-1.5 rounded-full text-[11px] font-mono-tech uppercase transition-colors"
                  [class.bg-[#e8a849]]="activeCurve() === c.key"
                  [class.text-[#060607]]="activeCurve() === c.key"
                  [class.font-bold]="activeCurve() === c.key"
                  [class.border]="activeCurve() !== c.key"
                  [class.border-white/20]="activeCurve() !== c.key"
                  [class.text-[#c7c2b9]]="activeCurve() !== c.key"
                >
                  {{ c.label }}
                </button>
              }
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div class="lg:col-span-8">
              <canvas #graphCanvas class="w-full h-56 sm:h-64 rounded-xl border border-white/10 bg-[#0b0908] block"></canvas>
            </div>
            <div class="lg:col-span-4 space-y-3">
              <div class="font-mono-tech text-sm uppercase tracking-wider text-[#e8a849]">{{ curveMeta().title }}</div>
              <p class="text-sm text-[#d2ccc2] leading-relaxed">{{ curveMeta().desc }}</p>
              <div class="text-[11px] font-mono-tech uppercase tracking-wider text-[#8c8881] pt-1">
                Left: F-Curve Keyframes &bull; Right: Live 2D Rig + Onion Skin
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class StoryboardLabComponent implements AfterViewInit {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('graphCanvas') graphCanvas?: ElementRef<HTMLCanvasElement>;

  readonly acts = input.required<StoryboardAct[]>();
  readonly activeIdx = signal(0);
  readonly activeCurve = signal<'linear' | 'ease' | 'overshoot' | 'twos'>('ease');

  readonly curveKeys: Array<{ key: 'linear' | 'ease' | 'overshoot' | 'twos'; label: string }> = [
    { key: 'linear', label: 'Linear (Robotic)' },
    { key: 'ease', label: 'Ease In-Out (Cinema)' },
    { key: 'overshoot', label: 'Anticipation & Bounce' },
    { key: 'twos', label: 'On Twos (12 FPS Anime)' },
  ];

  readonly activeAct = computed(() => {
    const list = this.acts();
    if (list.length === 0) return null;
    return list[this.activeIdx() % list.length];
  });

  readonly curveMeta = computed(() => CURVE_PRESETS[this.activeCurve()]);

  selectAct(idx: number): void {
    const len = this.acts().length;
    if (len === 0) return;
    this.activeIdx.set(((idx % len) + len) % len);
  }

  illustrationHtml(key: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(ILLUSTRATIONS[key] || ILLUSTRATIONS['modeling']);
  }

  tiltCard(event: PointerEvent): void {
    if (this.motion.motionPaused()) return;
    const el = event.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const nx = (event.clientX - r.left) / r.width - 0.5;
    const ny = (event.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${nx * 10}deg) rotateX(${-ny * 8}deg) rotate(-1deg)`;
  }

  resetCard(event: PointerEvent): void {
    (event.currentTarget as HTMLElement).style.transform = 'perspective(900px) rotate(-1.5deg)';
  }

  ngAfterViewInit(): void {
    const canvas = this.graphCanvas?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(360, Math.floor(r.width));
      canvas.height = Math.max(180, Math.floor(r.height));
    };
    resize();
    window.addEventListener('resize', resize);

    let phase = 0;
    let rafId = 0;

    const tick = () => {
      if (!this.motion.motionPaused()) phase = (phase + 0.0085) % 1;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const splitX = w * 0.56;
      ctx.strokeStyle = 'rgba(242,239,233,0.08)';
      ctx.lineWidth = 1;
      for (let gx = 28; gx < splitX - 18; gx += 36) {
        ctx.beginPath(); ctx.moveTo(gx, 16); ctx.lineTo(gx, h - 16); ctx.stroke();
      }
      for (let gy = 20; gy < h - 16; gy += 32) {
        ctx.beginPath(); ctx.moveTo(20, gy); ctx.lineTo(splitX - 18, gy); ctx.stroke();
      }

      const gLeft = 36;
      const gRight = splitX - 32;
      const gTop = 36;
      const gBot = h - 34;
      const curve = this.activeCurve();
      const fn = CURVE_PRESETS[curve].fn;

      ctx.strokeStyle = '#e8a849';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        const v = fn(t);
        const px = gLeft + t * (gRight - gLeft);
        const py = gBot - v * (gBot - gTop);
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = '#e8a849';
      ctx.fillRect(gLeft - 4, gBot - 4, 8, 8);
      ctx.fillRect(gRight - 4, gTop - 4, 8, 8);

      const curVal = fn(phase);
      const playX = gLeft + phase * (gRight - gLeft);
      const playY = gBot - curVal * (gBot - gTop);
      ctx.strokeStyle = '#e63946';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(playX, 16); ctx.lineTo(playX, h - 16); ctx.stroke();
      ctx.fillStyle = '#e63946';
      ctx.beginPath(); ctx.arc(playX, playY, 5, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = 'rgba(242,239,233,0.16)';
      ctx.beginPath(); ctx.moveTo(splitX, 12); ctx.lineTo(splitX, h - 12); ctx.stroke();

      const rLeft = splitX + 34;
      const rRight = w - 34;
      const trackY = h * 0.65;
      ctx.strokeStyle = 'rgba(242,239,233,0.2)';
      ctx.beginPath(); ctx.moveTo(rLeft, trackY); ctx.lineTo(rRight, trackY); ctx.stroke();

      for (let ghost = 3; ghost >= 1; ghost--) {
        const gt = Math.max(0, phase - ghost * 0.045);
        const gv = fn(gt);
        const gx = rLeft + gv * (rRight - rLeft);
        ctx.fillStyle = `rgba(232, 168, 73, ${0.14 - ghost * 0.03})`;
        ctx.fillRect(gx - 12, trackY - 26, 24, 24);
      }

      const bx = rLeft + curVal * (rRight - rLeft);
      const squash = curve === 'overshoot' ? Math.sin(phase * Math.PI) * 5 : 0;
      ctx.fillStyle = '#181411';
      ctx.strokeStyle = '#e8a849';
      ctx.lineWidth = 2;
      ctx.fillRect(bx - (13 + squash * 0.5), trackY - (28 - squash), 26 + squash, 26 - squash);
      ctx.strokeRect(bx - (13 + squash * 0.5), trackY - (28 - squash), 26 + squash, 26 - squash);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(bx + 2, trackY - (21 - squash), 6, 4);

      ctx.fillStyle = '#8c8881';
      ctx.font = '600 10px monospace';
      ctx.fillText('F-CURVE INTERPOLATION', 24, 22);
      ctx.fillText('2D MOTION PREVIEW (ONION SKIN)', splitX + 20, 22);

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    });
  }
}
