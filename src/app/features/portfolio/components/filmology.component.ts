import { Component, computed, inject, input, output, signal } from '@angular/core';
import { ProjectItem } from '../../../core/models/portfolio.models';
import { MotionService } from '../../../core/services/motion.service';
import { onImageFallback } from '../../../core/utils/fallback-canvas';

@Component({
  selector: 'app-filmology',
  standalone: true,
  template: `
    <section id="sec-04" class="relative py-24 sm:py-32 px-4 sm:px-8 max-w-[1440px] mx-auto border-t border-white/10">
      <div class="flex flex-wrap items-end justify-between gap-6 mb-14">
        <div class="space-y-3">
          <div class="text-xs font-mono-tech uppercase tracking-[0.2em] text-[#8c8881]">
            /04 Theatrical Filmology
          </div>
          <h2 class="font-display text-5xl sm:text-7xl uppercase text-[#f2efe9]">
            Selected Films
          </h2>
        </div>

        <div class="flex flex-wrap gap-2" role="group" aria-label="Filter films by category">
          @for (f of filterOptions(); track f.key) {
            <button
              type="button"
              (click)="filter.set(f.key)"
              class="px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-wider transition-colors"
              [class.bg-[#f2efe9]]="filter() === f.key"
              [class.text-[#060607]]="filter() === f.key"
              [class.font-bold]="filter() === f.key"
              [class.border]="filter() !== f.key"
              [class.border-white/20]="filter() !== f.key"
              [class.text-[#c7c2b9]]="filter() !== f.key"
            >
              {{ f.label }} [{{ f.count }}]
            </button>
          }
        </div>
      </div>

      <!-- Flagship Widescreen Showcases -->
      <div class="space-y-14 mb-24">
        @for (proj of flagships(); track proj.id) {
          <article class="scroll-reveal rounded-2xl border border-white/15 bg-[#0b0b0d] overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.65)]">
            <div class="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden bg-black group">
              <img
                [src]="proj.images[activeThumb(proj.id)] || proj.images[0] || ''"
                [alt]="proj.title"
                (error)="handleImgError($event, proj.themeKey, proj.title)"
                class="w-full h-full object-cover opacity-80 group-hover:scale-[1.03] transition-transform duration-700"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-[#060607] via-[#060607]/25 to-transparent"></div>

              <div class="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech uppercase tracking-widest">
                <span class="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[#e8a849]">{{ proj.typeLabel }}</span>
                <span class="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[#f2efe9]">{{ proj.releaseDateLabel }}</span>
              </div>

              <div class="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h3 class="font-display text-3xl sm:text-5xl md:text-6xl uppercase text-[#f2efe9]">{{ proj.title }}</h3>
                  <p class="mt-2 text-xs sm:text-sm text-[#dedad2] max-w-xl">{{ proj.summary }}</p>
                </div>

                @if (proj.images.length > 0) {
                  <div class="flex items-center gap-2 shrink-0 bg-black/65 backdrop-blur-md p-2 rounded-xl border border-white/15" data-cursor="FRAME">
                    @for (src of proj.images; track $index; let tIdx = $index) {
                      <button
                        type="button"
                        (mouseenter)="setThumb(proj.id, tIdx)"
                        (click)="setThumb(proj.id, tIdx)"
                        [attr.aria-label]="'Preview frame ' + (tIdx + 1) + ' of ' + proj.title"
                        class="w-14 h-9 sm:w-20 sm:h-12 rounded-md overflow-hidden border-2 transition-all duration-300"
                        [class.border-[#e8a849]]="activeThumb(proj.id) === tIdx"
                        [class.-translate-y-1]="activeThumb(proj.id) === tIdx"
                        [class.scale-105]="activeThumb(proj.id) === tIdx"
                        [class.border-white/25]="activeThumb(proj.id) !== tIdx"
                        [class.opacity-65]="activeThumb(proj.id) !== tIdx"
                      >
                        <img [src]="src" alt="" (error)="handleImgError($event, proj.themeKey, proj.title)" class="w-full h-full object-cover" />
                      </button>
                    }
                  </div>
                }
              </div>
            </div>

            <div class="px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 text-xs font-mono-tech uppercase tracking-wider">
              <div class="flex flex-wrap items-center gap-4 text-[#8c8881]">
                <span><strong class="text-[#f2efe9]">Location:</strong> {{ proj.location }}</span>
                <span><strong class="text-[#f2efe9]">Pipeline:</strong> {{ proj.tools.slice(0, 3).join(' • ') }}</span>
              </div>
              <button
                type="button"
                data-cursor="SCREEN"
                (click)="openProject.emit(proj)"
                class="px-5 py-2 rounded-full bg-[#f2efe9] text-[#060607] font-bold hover:bg-[#e8a849] transition-colors"
              >
                Open Screening &rarr;
              </button>
            </div>
          </article>
        }
      </div>

      <!-- 35mm Analog Contact Sheet -->
      <div class="space-y-6">
        <div class="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 class="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#8c8881]">
            35mm Contact Sheet // Shorts, Ghibli Studies &amp; Environments
          </h3>
          <span class="font-mono-tech text-xs text-[#e8a849]">{{ filteredProjects().length }} Works</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (proj of archiveOthers(); track proj.id; let idx = $index) {
            <article
              (pointermove)="onCardTilt($event)"
              (pointerleave)="resetCardTilt($event)"
              class="scroll-reveal group rounded-xl border border-white/15 bg-[#0b0b0d] overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-[#e8a849]/60"
            >
              <div>
                <div class="film-sprockets bg-[#060607] border-b border-white/10"></div>
                <div class="relative aspect-video overflow-hidden bg-black">
                  <img
                    [src]="proj.images[0] || ''"
                    [alt]="proj.title"
                    (error)="handleImgError($event, proj.themeKey, proj.title)"
                    class="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                  />
                  <span class="absolute top-2.5 left-3 px-2 py-0.5 rounded bg-black/75 border border-white/15 text-[10px] font-mono-tech uppercase tracking-wider text-[#e8a849]">
                    FRAME {{ (idx + 5).toString().padStart(2, '0') }}A
                  </span>
                </div>
                <div class="film-sprockets bg-[#060607] border-t border-b border-white/10"></div>

                <div class="p-5 space-y-2">
                  <div class="text-[11px] font-mono-tech uppercase tracking-wider text-[#8c8881]">
                    {{ proj.releaseDateLabel }} &bull; {{ proj.typeLabel }}
                  </div>
                  <h4 class="font-display text-2xl uppercase text-[#f2efe9] group-hover:text-[#e8a849] transition-colors">
                    {{ proj.title }}
                  </h4>
                  <p class="text-xs sm:text-sm text-[#c7c2b9] leading-relaxed">{{ proj.summary }}</p>
                </div>
              </div>

              <div class="px-5 pb-5 pt-2 flex items-center justify-between border-t border-white/10">
                <span class="text-[11px] font-mono-tech text-[#8c8881]">{{ proj.tools.slice(0, 2).join(' • ') }}</span>
                <button
                  type="button"
                  data-cursor="VIEW"
                  (click)="openProject.emit(proj)"
                  class="text-xs font-mono-tech uppercase tracking-wider text-[#f2efe9] hover:text-[#e8a849]"
                >
                  Inspect &rarr;
                </button>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class FilmologyComponent {
  private readonly motion = inject(MotionService);

  readonly projects = input.required<ProjectItem[]>();
  readonly openProject = output<ProjectItem>();

  readonly filter = signal<'all' | 'featured' | 'personal' | 'commercial'>('all');
  readonly thumbMap = signal<Record<number, number>>({});

  readonly filterOptions = computed(() => {
    const all = this.projects();
    return [
      { key: 'all' as const, label: 'All Films', count: all.length },
      { key: 'featured' as const, label: 'Featured', count: all.filter((p) => p.isFeatured).length },
      { key: 'personal' as const, label: 'Short Films', count: all.filter((p) => p.category.toLowerCase() === 'personal').length },
      { key: 'commercial' as const, label: 'Commercial', count: all.filter((p) => p.category.toLowerCase() === 'commercial').length },
    ];
  });

  readonly filteredProjects = computed(() => {
    const f = this.filter();
    return this.projects().filter((p) => {
      if (f === 'featured') return p.isFeatured;
      if (f === 'personal') return p.category.toLowerCase() === 'personal';
      if (f === 'commercial') return p.category.toLowerCase() === 'commercial';
      return true;
    });
  });

  readonly flagships = computed(() => this.filteredProjects().filter((p) => p.isFlagship));
  readonly archiveOthers = computed(() => this.filteredProjects().filter((p) => !p.isFlagship));

  activeThumb(projectId: number): number {
    return this.thumbMap()[projectId] ?? 0;
  }

  setThumb(projectId: number, idx: number): void {
    this.thumbMap.update((m) => ({ ...m, [projectId]: idx }));
  }

  onCardTilt(event: PointerEvent): void {
    if (this.motion.motionPaused()) return;
    const el = event.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const nx = (event.clientX - r.left) / r.width - 0.5;
    const ny = (event.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(700px) rotateY(${nx * 6}deg) rotateX(${-ny * 5}deg) translateY(-4px)`;
  }

  resetCardTilt(event: PointerEvent): void {
    (event.currentTarget as HTMLElement).style.transform = '';
  }

  handleImgError(event: Event, theme: string, title: string): void {
    onImageFallback(event, theme, title);
  }
}
