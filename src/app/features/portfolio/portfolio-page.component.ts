import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectItem, PublicPortfolio } from '../../core/models/portfolio.models';
import { MotionService } from '../../core/services/motion.service';
import { PortfolioApiService } from '../../core/services/portfolio-api.service';
import { applyDialogLightDismissFallback } from '../../core/utils/fallback-canvas';
import { BookingFooterComponent } from './components/booking-footer.component';
import { ClapperPreloaderComponent } from './components/clapper-preloader.component';
import { CraftArsenalComponent } from './components/craft-arsenal.component';
import { FilmologyComponent } from './components/filmology.component';
import { InsideShotLabComponent } from './components/inside-shot-lab.component';
import { ScreeningModalComponent } from './components/screening-modal.component';
import { ScreeningRoomComponent } from './components/screening-room.component';
import { StoryboardLabComponent } from './components/storyboard-lab.component';
import { ViewfinderHeroComponent } from './components/viewfinder-hero.component';

@Component({
  selector: 'app-portfolio-page',
  standalone: true,
  imports: [
    RouterLink,
    ClapperPreloaderComponent,
    ViewfinderHeroComponent,
    ScreeningRoomComponent,
    InsideShotLabComponent,
    FilmologyComponent,
    StoryboardLabComponent,
    CraftArsenalComponent,
    BookingFooterComponent,
    ScreeningModalComponent,
  ],
  template: `
    <div class="film-grain" aria-hidden="true"></div>

    <!-- Custom Cinema Reticle Cursor (Fine pointer) -->
    @if (finePointer()) {
      <div
        aria-hidden="true"
        class="fixed top-0 left-0 rounded-full border pointer-events-none z-100 flex items-center justify-center transition-[width,height,background-color,border-color,color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]"
        [style.transform]="'translate3d(' + ringPos().x + 'px,' + ringPos().y + 'px,0) translate(-50%,-50%)'"
        [class.w-10]="!cursorLabel()"
        [class.h-10]="!cursorLabel()"
        [class.border-white/45]="!cursorLabel()"
        [class.min-w-[92px]]="!!cursorLabel()"
        [class.h-8]="!!cursorLabel()"
        [class.px-3.5]="!!cursorLabel()"
        [class.bg-[#f2efe9]]="!!cursorLabel()"
        [class.border-[#f2efe9]]="!!cursorLabel()"
        [class.text-[#060607]]="!!cursorLabel()"
      >
        @if (cursorLabel()) {
          <span class="text-[10px] font-bold tracking-[0.12em] uppercase whitespace-nowrap">{{ cursorLabel() }}</span>
        }
      </div>
      <div
        aria-hidden="true"
        class="fixed top-0 left-0 w-[5px] h-[5px] rounded-full bg-[var(--accent)] pointer-events-none z-101"
        [style.transform]="'translate3d(' + rawPos().x + 'px,' + rawPos().y + 'px,0) translate(-50%,-50%)'"
      ></div>
    }

    <!-- Interactive Clapperboard Preloader -->
    <app-clapper-preloader
      #preloader
      [directorName]="portfolio()?.profile?.fullName || 'Swagoto Mahbub'"
      (entered)="onPreloaderEntered()"
    />

    <!-- Ultra-Minimal 3-Point Cinema HUD Header -->
    <header class="fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-[#060607]/78 border-b border-white/10">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <a href="#sec-01" class="flex items-center gap-3 shrink-0 group" data-cursor="HOME">
          <span class="tally-blink w-2.5 h-2.5 rounded-full bg-[#e63946] shadow-[0_0_10px_#e63946]"></span>
          <span class="text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] text-[#f2efe9] whitespace-nowrap">
            {{ portfolio()?.profile?.fullName || 'Swagoto Mahbub' }}
          </span>
          <span class="hidden md:inline-block px-2 py-0.5 rounded border border-white/15 text-[10px] font-mono-tech uppercase tracking-widest text-[#8c8881]">
            24 FPS
          </span>
        </a>

        <div class="hidden sm:flex items-center gap-2 font-mono-tech text-xs tracking-[0.2em] text-[#8c8881]">
          <span class="text-[#e8a849]">TC</span>
          <span class="text-[#f2efe9] tabular-nums">{{ timecode() }}</span>
        </div>

        <div class="flex items-center gap-2 sm:gap-3 shrink-0">
          <!-- WCAG 2.2.2 Pause, Stop, Hide control (NO aria-pressed) -->
          <button
            id="motion-toggle"
            type="button"
            (click)="motion.toggle()"
            class="px-3 py-1.5 rounded-full border border-white/15 text-[11px] font-mono-tech uppercase tracking-wider text-[#f2efe9] hover:border-[#e8a849] hover:text-[#e8a849] transition-colors whitespace-nowrap"
          >
            {{ motion.motionPaused() ? 'Play Motion' : 'Pause Motion' }}
          </button>

          <button
            type="button"
            data-cursor="INDEX"
            (click)="openIndexModal()"
            class="px-3 py-1.5 rounded-full border border-white/20 text-[11px] font-mono-tech uppercase tracking-wider text-[#f2efe9] hover:border-[#f2efe9] transition-colors whitespace-nowrap"
          >
            Reel Index
          </button>

          <a
            href="#sec-07"
            data-cursor="BOOK"
            class="px-3.5 sm:px-4 py-1.5 rounded-full bg-[#f2efe9] text-[#060607] text-[11px] font-bold uppercase tracking-widest hover:bg-[#e8a849] transition-colors whitespace-nowrap"
          >
            Hire
          </a>
        </div>
      </div>
    </header>

    <!-- Vertical Act Indicator Rail -->
    <nav aria-label="Chapter progress" class="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-3">
      @for (act of actLinks; track act.id) {
        <a
          [href]="'#' + act.id"
          class="flex items-center gap-2 text-[10px] font-mono-tech transition-colors"
          [class.text-[#e8a849]]="activeActId() === act.id"
          [class.text-[#8c8881]]="activeActId() !== act.id"
        >
          <span>{{ act.num }}</span>
          <span
            class="rounded-full transition-all"
            [class.bg-[#e8a849]]="activeActId() === act.id"
            [class.w-2]="activeActId() === act.id"
            [class.h-2]="activeActId() === act.id"
            [class.bg-white/30]="activeActId() !== act.id"
            [class.w-1.5]="activeActId() !== act.id"
            [class.h-1.5]="activeActId() !== act.id"
          ></span>
        </a>
      }
    </nav>

    <main class="relative z-10">
      @if (loading()) {
        <div class="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-6">
          <div class="w-10 h-10 rounded-full border-2 border-[#e8a849] border-t-transparent animate-spin"></div>
          <p class="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#8c8881]">Loading Screening Room Reel...</p>
        </div>
      } @else if (loadError()) {
        <div class="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-6">
          <p class="font-display text-3xl uppercase text-[#e63946]">Backend Offline</p>
          <p class="text-sm text-[#c7c2b9] max-w-md">{{ loadError() }}</p>
          <button type="button" (click)="fetchPortfolio()" class="px-5 py-2.5 rounded-full bg-[#e8a849] text-[#060607] text-xs font-bold uppercase tracking-widest">
            Retry Connection
          </button>
        </div>
      } @else if (portfolio(); as data) {
        <app-viewfinder-hero
          [profile]="data.profile"
          [projects]="data.projects"
          [heroMasked]="heroMasked()"
          [normMouse]="normMouse()"
          (watchProject)="openScreening($event)"
          (replaySlate)="replayPreloader()"
        />

        <app-screening-room
          [profile]="data.profile"
          [scrollProgress]="scrollProgress()"
          (playShowreel)="openShowreel()"
        />

        <app-inside-shot-lab [projects]="data.projects" />

        <app-filmology [projects]="data.projects" (openProject)="openScreening($event)" />

        <app-storyboard-lab [acts]="data.storyboardActs" />

        <app-craft-arsenal [items]="data.craftItems" />

        <app-booking-footer [profile]="data.profile" (replaySlate)="replayPreloader()" />
      }
    </main>

    <!-- Native <dialog>: Reel Index -->
    <dialog #indexDialog closedby="any" aria-labelledby="index-dialog-title" (close)="onIndexClose()">
      <div class="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10 shrink-0">
        <span class="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#e8a849]">Director's Reel Index</span>
        <form method="dialog">
          <button autofocus type="submit" value="close" class="px-3.5 py-1.5 rounded-full border border-white/20 text-xs font-mono-tech uppercase tracking-wider text-[#f2efe9] hover:border-[#e8a849] hover:text-[#e8a849]">
            Close &times;
          </button>
        </form>
      </div>
      <div class="p-6 sm:p-8 overflow-y-auto space-y-6">
        <h1 id="index-dialog-title" class="font-display text-3xl sm:text-4xl uppercase text-[#f2efe9]">Jump to Act</h1>
        <nav aria-label="Reel chapters" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          @for (act of actLinks; track act.id) {
            <a [href]="'#' + act.id" (click)="closeIndexModal()" class="p-4 rounded-xl border border-white/10 bg-[#060607] hover:border-[#e8a849] transition-colors">
              <div class="font-mono-tech text-xs text-[#e8a849]">/{{ act.num }}</div>
              <div class="font-bold text-lg text-[#f2efe9] mt-1">{{ act.title }}</div>
            </a>
          }
        </nav>
        <div class="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <span class="text-xs text-[#8c8881]">Manage films, bio, storyboard &amp; inbox:</span>
          <a routerLink="/admin" (click)="closeIndexModal()" class="px-4 py-2 rounded-full border border-[#e8a849]/60 text-xs font-mono-tech uppercase tracking-wider text-[#e8a849] hover:bg-[#e8a849] hover:text-[#060607] transition-colors">
            Open Director Admin &rarr;
          </a>
        </div>
      </div>
    </dialog>

    <app-screening-modal #screeningModal />
  `,
})
export class PortfolioPageComponent implements OnInit, AfterViewInit {
  private readonly api = inject(PortfolioApiService);
  private readonly destroyRef = inject(DestroyRef);
  readonly motion = inject(MotionService);

  @ViewChild('preloader') preloader?: ClapperPreloaderComponent;
  @ViewChild('screeningModal') screeningModal?: ScreeningModalComponent;
  @ViewChild('indexDialog') indexDialog?: ElementRef<HTMLDialogElement>;

  readonly portfolio = signal<PublicPortfolio | null>(null);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly heroMasked = signal(false);

  readonly scrollProgress = signal(0);
  readonly activeActId = signal('sec-01');
  readonly finePointer = signal(
    typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches
  );

  readonly rawPos = signal({ x: -100, y: -100 });
  readonly ringPos = signal({ x: -100, y: -100 });
  readonly normMouse = signal({ x: 0.5, y: 0.5 });
  readonly cursorLabel = signal('');

  readonly actLinks = [
    { id: 'sec-01', num: '01', title: "Director's Viewfinder" },
    { id: 'sec-02', num: '02', title: 'Screening Room & Showreel' },
    { id: 'sec-03', num: '03', title: 'Inside The Shot (3D Lab)' },
    { id: 'sec-04', num: '04', title: 'Theatrical Filmology' },
    { id: 'sec-05', num: '05', title: 'Storyboard & Graph Lab' },
    { id: 'sec-06', num: '06', title: "Director's Craft & Arsenal" },
    { id: 'sec-07', num: '07', title: 'Booking Slate & Runner' },
  ];

  readonly timecode = computed(() => {
    const totalFrames = Math.round(this.scrollProgress() * 2400);
    const mins = Math.floor(totalFrames / (24 * 60));
    const secs = Math.floor((totalFrames / 24) % 60);
    const frms = totalFrames % 24;
    return `00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frms).padStart(2, '0')}`;
  });

  ngOnInit(): void {
    this.fetchPortfolio();
  }

  fetchPortfolio(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.api.getPublicPortfolio().subscribe({
      next: (data) => {
        this.portfolio.set(data);
        this.loading.set(false);
        setTimeout(() => this.setupScrollRevealFallback(), 50);
      },
      error: () => {
        this.loading.set(false);
        this.loadError.set('Unable to reach the ASP.NET Core API at /api/portfolio. Ensure the backend server is running.');
      },
    });
  }

  ngAfterViewInit(): void {
    if (this.indexDialog?.nativeElement) {
      applyDialogLightDismissFallback(this.indexDialog.nativeElement);
    }

    const onScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      this.scrollProgress.set(Math.min(1, Math.max(0, window.scrollY / maxScroll)));

      let cur = 'sec-01';
      for (const act of this.actLinks) {
        const el = document.getElementById(act.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) {
          cur = act.id;
        }
      }
      this.activeActId.set(cur);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const onPointerMove = (e: PointerEvent) => {
      this.rawPos.set({ x: e.clientX, y: e.clientY });
      this.normMouse.set({
        x: e.clientX / Math.max(window.innerWidth, 1),
        y: e.clientY / Math.max(window.innerHeight, 1),
      });
    };
    const onPointerOver = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]');
      this.cursorLabel.set(target ? target.getAttribute('data-cursor') || '' : '');
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver);

    let rx = -100;
    let ry = -100;
    let rafId = 0;
    const loopCursor = () => {
      const target = this.rawPos();
      rx += (target.x - rx) * 0.18;
      ry += (target.y - ry) * 0.18;
      this.ringPos.set({ x: rx, y: ry });
      rafId = requestAnimationFrame(loopCursor);
    };
    if (this.finePointer()) {
      rafId = requestAnimationFrame(loopCursor);
    }

    this.destroyRef.onDestroy(() => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerover', onPointerOver);
      cancelAnimationFrame(rafId);
    });
  }

  private setupScrollRevealFallback(): void {
    if (
      !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    ) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('js-reveal-visible');
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12 }
      );
      document.querySelectorAll('.scroll-reveal:not(.js-reveal-visible)').forEach((el) => {
        el.classList.add('js-reveal-pending');
        observer.observe(el);
      });
    }
  }

  onPreloaderEntered(): void {
    this.heroMasked.set(true);
    setTimeout(() => this.heroMasked.set(false), 160);
  }

  replayPreloader(): void {
    this.preloader?.replay();
  }

  openScreening(project: ProjectItem): void {
    this.screeningModal?.open(project);
  }

  openShowreel(): void {
    const p = this.portfolio()?.profile;
    if (!p) return;
    this.screeningModal?.open({
      id: 0,
      slug: 'showreel',
      title: `${p.showreelTitle} (${p.showreelYearRange})`,
      category: 'Showreel',
      isFeatured: true,
      isFlagship: true,
      showInHero: false,
      sortOrder: 0,
      typeLabel: 'Official 3D Animation Showreel',
      releaseDateLabel: p.showreelRuntime,
      location: p.location,
      lensMeta: '',
      accentHex: '#e8a849',
      accentRgb: '232, 168, 73',
      atmosphereType: 'dust',
      themeKey: 'showreel',
      summary: '',
      description: p.bioParagraph2,
      tools: ['Blender', 'After Effects', 'Premiere Pro', 'Audacity'],
      images: [p.showreelThumbnailUrl],
      youtubeId: p.showreelYoutubeId,
      isPublished: true,
      createdAtUtc: '',
      updatedAtUtc: '',
    });
  }

  openIndexModal(): void {
    this.indexDialog?.nativeElement.showModal();
  }

  closeIndexModal(): void {
    this.indexDialog?.nativeElement.close();
  }

  onIndexClose(): void {
    if (this.indexDialog?.nativeElement) {
      this.indexDialog.nativeElement.returnValue = '';
    }
  }
}
