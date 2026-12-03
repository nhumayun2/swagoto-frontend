import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ProjectItem, SiteProfile } from '../../../core/models/portfolio.models';
import { MotionService } from '../../../core/services/motion.service';
import { onImageFallback } from '../../../core/utils/fallback-canvas';

@Component({
  selector: 'app-viewfinder-hero',
  standalone: true,
  template: `
    <section id="sec-01" class="relative min-h-screen pt-20 pb-8 px-4 sm:px-8 flex flex-col justify-between overflow-hidden">
      <!-- Full-bleed Parallax Cinema Backdrop -->
      <div
        class="absolute inset-0 z-0 pointer-events-none transition-[opacity,transform] duration-450 ease-out"
        [class.opacity-20]="cutting()"
        [style.transform]="backdropTransform()"
      >
        @if (activeScene(); as scene) {
          <img
            [src]="scene.images[0] || ''"
            [alt]="scene.title + ' keyframe'"
            (error)="handleImgError($event, scene.themeKey, scene.title)"
            class="w-full h-full object-cover opacity-55"
          />
        }
      </div>

      <div aria-hidden="true" class="absolute inset-0 z-0 pointer-events-none bg-gradient-to-b from-[#060607]/85 via-[#060607]/35 to-[#060607]"></div>
      <div aria-hidden="true" class="absolute inset-0 z-0 pointer-events-none bg-gradient-to-r from-[#060607]/85 via-transparent to-[#060607]/60"></div>

      <!-- Atmospheric Rain/Fog/Dust Canvas & Anamorphic Lens Flare Sweep -->
      <canvas #atmosphereCanvas aria-hidden="true" class="absolute inset-0 w-full h-full z-0 pointer-events-none"></canvas>
      <div
        aria-hidden="true"
        class="absolute top-[48%] -left-[35%] w-[65%] h-[3px] z-10 pointer-events-none transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        [style.background]="'linear-gradient(90deg, transparent, rgba(' + (activeScene()?.accentRgb || '230,57,70') + ',0.85), rgba(242,239,233,0.95), transparent)'"
        [style.box-shadow]="'0 0 32px 6px rgba(' + (activeScene()?.accentRgb || '230,57,70') + ',0.45)'"
        [class.opacity-90]="flareSweeping()"
        [class.opacity-0]="!flareSweeping()"
        [style.transform]="flareSweeping() ? 'translateX(220%)' : 'translateX(-20%)'"
      ></div>

      <!-- Viewfinder Corner Brackets & Focus Reticle -->
      <div aria-hidden="true" class="pointer-events-none absolute inset-x-4 sm:inset-x-8 top-20 bottom-6 z-10">
        <div class="absolute top-0 left-0 w-5 h-5 border-t border-l border-white/35"></div>
        <div class="absolute top-0 right-0 w-5 h-5 border-t border-r border-white/35"></div>
        <div class="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-white/35"></div>
        <div class="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-white/35"></div>

        <div
          class="hidden md:flex absolute top-1/2 left-1/2 w-16 h-16 items-center justify-center opacity-35"
          [style.transform]="reticleTransform()"
        >
          <span class="w-3 h-px bg-[#e8a849]"></span>
          <span class="h-3 w-px bg-[#e8a849] absolute"></span>
          <span class="w-12 h-12 rounded-full border border-dashed border-white/30 absolute"></span>
        </div>
      </div>

      <!-- Telemetry Row -->
      <div class="relative z-20 max-w-[1440px] w-full mx-auto flex flex-wrap items-center justify-between gap-3 pt-3 text-[11px] font-mono-tech uppercase tracking-[0.2em] text-[#d5d0c7]">
        <div class="flex items-center gap-2.5">
          <span class="w-2 h-2 rounded-full bg-[var(--accent)]"></span>
          <span>{{ profile().roleHeadline }}</span>
        </div>
        <div class="text-[#8c8881]">
          {{ activeScene()?.lensMeta || '35MM ANAMORPHIC • f/1.4 • ISO 800' }}
        </div>
      </div>

      <!-- Monumental Display & Screening CTA -->
      <div class="relative z-20 max-w-[1440px] w-full mx-auto my-auto py-8 space-y-6">
        @if (activeScene(); as scene) {
          <div class="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-mono-tech uppercase tracking-[0.18em]">
            <span class="text-[var(--accent)]">Now Screening</span>
            <span class="text-white/30">/</span>
            <span class="text-[#f2efe9]">0{{ activeIdx() + 1 }}. {{ scene.title }} ({{ scene.releaseDateLabel }})</span>
          </div>
        }

        <h1 class="font-display text-[15vw] sm:text-[11vw] xl:text-[9.5rem] uppercase tracking-tighter select-none">
          <span class="overflow-hidden block">
            <span class="block text-[#f2efe9] transition-[transform,opacity] duration-900 ease-[cubic-bezier(0.16,1,0.3,1)]"
              [class.translate-y-full]="heroMasked()"
              [class.opacity-0]="heroMasked()">
              {{ firstName() }}
            </span>
          </span>
          <span class="overflow-hidden block">
            <span class="block text-outline-ivory transition-[transform,opacity] duration-900 ease-[cubic-bezier(0.16,1,0.3,1)]"
              [class.translate-y-full]="heroMasked()"
              [class.opacity-0]="heroMasked()">
              {{ lastName() }}
            </span>
          </span>
        </h1>

        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-6 max-w-4xl">
          <p class="text-sm sm:text-lg text-[#dedad2] max-w-xl leading-relaxed bg-black/35 backdrop-blur-sm p-3 sm:p-0 sm:bg-transparent rounded-xl">
            {{ activeScene()?.summary || profile().tagline }}
          </p>

          <div class="flex items-center gap-3 shrink-0">
            @if (activeScene(); as scene) {
              <button
                type="button"
                data-cursor="SCREEN"
                (click)="watchProject.emit(scene)"
                class="px-6 py-3 rounded-full bg-[var(--accent)] text-white text-xs font-mono-tech font-bold uppercase tracking-[0.18em] hover:brightness-110 transition-all shadow-[0_12px_36px_rgba(var(--accent-rgb),0.35)]"
              >
                Watch Active Film &nearr;
              </button>
            }
            <a
              href="#sec-03"
              class="px-5 py-3 rounded-full border border-white/25 bg-black/45 backdrop-blur-md text-xs font-mono-tech uppercase tracking-[0.18em] text-[#f2efe9] hover:border-[#e8a849] transition-colors"
            >
              3D Lab &darr;
            </a>
          </div>
        </div>
      </div>

      <!-- Bottom 5-Scene Switcher with Mini Thumbnails -->
      <div class="relative z-20 max-w-[1440px] w-full mx-auto pt-4 border-t border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <button
            type="button"
            aria-label="Previous featured film scene"
            (click)="selectScene(activeIdx() - 1)"
            class="w-9 h-9 rounded-full border border-white/20 bg-black/50 flex items-center justify-center shrink-0 hover:border-[#e8a849] hover:text-[#e8a849] transition-colors"
          >
            &larr;
          </button>

          <div class="flex items-center gap-2">
            @for (sc of heroScenes(); track sc.id; let i = $index) {
              <button
                type="button"
                (click)="selectScene(i)"
                class="flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full border text-[11px] font-mono-tech uppercase tracking-wider whitespace-nowrap transition-colors"
                [class.bg-[#f2efe9]]="i === activeIdx()"
                [class.text-[#060607]]="i === activeIdx()"
                [class.border-[#f2efe9]]="i === activeIdx()"
                [class.bg-black/55]="i !== activeIdx()"
                [class.text-[#c7c2b9]]="i !== activeIdx()"
                [class.border-white/20]="i !== activeIdx()"
              >
                <img
                  [src]="sc.images[0] || ''"
                  alt=""
                  (error)="handleImgError($event, sc.themeKey, sc.title)"
                  class="w-7 h-5 rounded-full object-cover shrink-0 border border-white/20"
                />
                <span>0{{ i + 1 }} {{ shortTitle(sc.title) }}</span>
              </button>
            }
          </div>

          <button
            type="button"
            aria-label="Next featured film scene"
            (click)="selectScene(activeIdx() + 1)"
            class="w-9 h-9 rounded-full border border-white/20 bg-black/50 flex items-center justify-center shrink-0 hover:border-[#e8a849] hover:text-[#e8a849] transition-colors"
          >
            &rarr;
          </button>
        </div>

        <div class="flex items-center justify-between md:justify-end gap-6 text-[11px] font-mono-tech uppercase tracking-[0.2em] text-[#8c8881] shrink-0">
          <button type="button" (click)="replaySlate.emit()" class="hover:text-[#e8a849] underline underline-offset-4">
            Replay Slate
          </button>
          <span class="text-[#f2efe9]">/01</span>
        </div>
      </div>
    </section>

    <!-- 35mm Kinetic Marquee Strip -->
    <div class="marquee-wrap border-t border-b border-white/15 bg-[#0b0b0d] overflow-hidden select-none">
      <div class="film-sprockets border-b border-white/10"></div>
      <div class="py-3 overflow-hidden">
        <div class="marquee-track font-mono-tech text-xs uppercase tracking-[0.25em] text-[#c7c2b9]">
          <span class="px-6 flex items-center gap-6">
            @for (item of profile().marqueeItems; track $index) {
              <span>{{ item }}</span>
              <span class="text-[#e8a849]">&bull;</span>
            }
          </span>
          <span class="px-6 flex items-center gap-6" aria-hidden="true">
            @for (item of profile().marqueeItems; track $index) {
              <span>{{ item }}</span>
              <span class="text-[#e8a849]">&bull;</span>
            }
          </span>
        </div>
      </div>
      <div class="film-sprockets border-t border-white/10"></div>
    </div>
  `,
})
export class ViewfinderHeroComponent implements AfterViewInit {
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('atmosphereCanvas') atmosphereCanvas!: ElementRef<HTMLCanvasElement>;

  readonly profile = input.required<SiteProfile>();
  readonly projects = input.required<ProjectItem[]>();
  readonly heroMasked = input<boolean>(false);
  readonly normMouse = input<{ x: number; y: number }>({ x: 0.5, y: 0.5 });

  readonly watchProject = output<ProjectItem>();
  readonly replaySlate = output<void>();

  readonly activeIdx = signal(0);
  readonly cutting = signal(false);
  readonly flareSweeping = signal(false);

  readonly heroScenes = computed(() => {
    const heroes = this.projects().filter((p) => p.showInHero);
    return heroes.length > 0 ? heroes : this.projects().slice(0, 5);
  });

  readonly activeScene = computed(() => {
    const list = this.heroScenes();
    if (list.length === 0) return null;
    return list[this.activeIdx() % list.length];
  });

  readonly firstName = computed(() => {
    const parts = this.profile().fullName.trim().split(/\s+/);
    return parts[0] || 'SWAGOTO';
  });

  readonly lastName = computed(() => {
    const parts = this.profile().fullName.trim().split(/\s+/);
    return parts.slice(1).join(' ') || 'MAHBUB';
  });

  readonly backdropTransform = computed(() => {
    if (this.motion.motionPaused()) return 'scale(1.05)';
    const m = this.normMouse();
    const ox = (m.x - 0.5) * -18;
    const oy = (m.y - 0.5) * -14;
    return `translate3d(${ox}px, ${oy}px, 0) scale(1.06)`;
  });

  readonly reticleTransform = computed(() => {
    if (this.motion.motionPaused()) return 'translate(-50%, -50%)';
    const m = this.normMouse();
    const ox = (m.x - 0.5) * 24;
    const oy = (m.y - 0.5) * 20;
    return `translate3d(calc(-50% + ${ox}px), calc(-50% + ${oy}px), 0)`;
  });

  constructor() {
    effect(() => {
      const sc = this.activeScene();
      if (sc && typeof document !== 'undefined') {
        document.documentElement.style.setProperty('--accent', sc.accentHex || '#e63946');
        document.documentElement.style.setProperty('--accent-rgb', sc.accentRgb || '230, 57, 70');
      }
    });
  }

  shortTitle(title: string): string {
    return title.split('|').pop()?.trim() || title;
  }

  selectScene(idx: number): void {
    const len = this.heroScenes().length;
    if (len === 0) return;
    const next = ((idx % len) + len) % len;
    this.cutting.set(true);
    if (!this.motion.motionPaused()) {
      this.flareSweeping.set(true);
      setTimeout(() => this.flareSweeping.set(false), 650);
    }
    setTimeout(() => {
      this.activeIdx.set(next);
      this.cutting.set(false);
    }, 130);
  }

  handleImgError(event: Event, theme: string, title: string): void {
    onImageFallback(event, theme, title);
  }

  ngAfterViewInit(): void {
    const canvas = this.atmosphereCanvas?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles = Array.from({ length: 54 }, () => ({
      x: Math.random(),
      y: Math.random(),
      s: 0.4 + Math.random() * 1.4,
      vx: -0.0005 - Math.random() * 0.0008,
      vy: 0.0015 + Math.random() * 0.0045,
      alpha: 0.12 + Math.random() * 0.35,
    }));

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(320, Math.floor(r.width));
      canvas.height = Math.max(320, Math.floor(r.height));
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const tick = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const sc = this.activeScene();
      const rgb = sc?.accentRgb || '232, 168, 73';
      const atmo = sc?.atmosphereType || 'dust';
      const paused = this.motion.motionPaused();

      for (const p of particles) {
        if (!paused) {
          if (atmo === 'rain') {
            p.x += p.vx * 2.2;
            p.y += p.vy * 3.4;
          } else if (atmo === 'embers') {
            p.x += Math.sin(p.y * 12) * 0.0006;
            p.y -= p.vy * 0.7;
          } else {
            p.x += p.vx * 0.4;
            p.y += p.vy * 0.25;
          }
          if (p.y > 1.05) p.y = -0.05;
          if (p.y < -0.05) p.y = 1.05;
          if (p.x < -0.05) p.x = 1.05;
          if (p.x > 1.05) p.x = -0.05;
        }

        const px = p.x * w;
        const py = p.y * h;
        if (atmo === 'rain') {
          ctx.strokeStyle = `rgba(242, 239, 233, ${p.alpha * 0.6})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - 4, py + 14 * p.s);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(${rgb}, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, p.s * 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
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
