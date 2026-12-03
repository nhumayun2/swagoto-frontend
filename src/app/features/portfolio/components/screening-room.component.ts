import { Component, computed, input, output } from '@angular/core';
import { SiteProfile } from '../../../core/models/portfolio.models';
import { onImageFallback } from '../../../core/utils/fallback-canvas';

@Component({
  selector: 'app-screening-room',
  standalone: true,
  template: `
    <section id="sec-02" class="relative py-24 sm:py-32 px-4 sm:px-8 max-w-[1440px] mx-auto">
      <!-- Live Scroll-Synced Blender Dope Sheet Timeline -->
      <div class="mb-12 rounded-xl border border-white/10 bg-[#0b0b0d] px-4 py-3">
        <div class="flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8c8881] mb-2">
          <span>Blender Dope Sheet // Scroll Timeline</span>
          <span class="text-[#e8a849]">FRAME {{ frameString() }} / 2400</span>
        </div>
        <div class="relative h-5 flex items-center">
          <div class="w-full h-px bg-white/15"></div>
          <div class="absolute left-0 h-0.5 bg-[#e8a849]" [style.width.%]="scrollPercent()"></div>
          <span class="absolute left-[12%] w-2.5 h-2.5 rotate-45 bg-[#e8a849] border border-black"></span>
          <span class="absolute left-[38%] w-2.5 h-2.5 rotate-45 bg-[#f2efe9]/60 border border-black"></span>
          <span class="absolute left-[66%] w-2.5 h-2.5 rotate-45 bg-[#f2efe9]/60 border border-black"></span>
          <span class="absolute left-[88%] w-2.5 h-2.5 rotate-45 bg-[#e63946] border border-black"></span>
          <div class="absolute top-0 bottom-0 w-0.5 bg-[#e63946]" [style.left.%]="scrollPercent()"></div>
        </div>
      </div>

      <div class="flex items-center justify-between text-xs font-mono-tech uppercase tracking-[0.2em] text-[#8c8881] mb-10">
        <span>The Screening Room &amp; Director's Cut</span>
        <span class="text-[#f2efe9]">/02</span>
      </div>

      <!-- Showreel Screening Frame -->
      <div class="scroll-reveal mb-16">
        <div class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-3 sm:p-5 shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech uppercase tracking-[0.2em] text-[#8c8881] pb-3">
            <span class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-[#e63946]"></span>
              <span class="text-[#f2efe9]">{{ profile().showreelTitle }} ({{ profile().showreelYearRange }})</span>
            </span>
            <span>Runtime: {{ profile().showreelRuntime }}</span>
          </div>

          <button
            type="button"
            data-cursor="PLAY REEL"
            (click)="playShowreel.emit()"
            class="group relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-xl overflow-hidden border border-white/10 bg-black block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a849]"
          >
            <img
              [src]="profile().showreelThumbnailUrl"
              alt="Swagoto Mahbub Showreel keyframe"
              (error)="handleImgError($event)"
              class="w-full h-full object-cover opacity-80 group-hover:scale-105 group-hover:opacity-95 transition-all duration-700"
            />
            <span class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30"></span>
            <span class="absolute inset-0 flex items-center justify-center">
              <span class="w-20 h-20 rounded-full border border-white/40 bg-black/55 backdrop-blur-md flex items-center justify-center group-hover:scale-110 group-hover:border-[#e8a849] group-hover:bg-[#e8a849] group-hover:text-[#060607] transition-all duration-300">
                <svg viewBox="0 0 24 24" class="w-8 h-8 ml-1" fill="currentColor"><polygon points="6,4 20,12 6,20" /></svg>
              </span>
            </span>
            <span class="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs font-mono-tech uppercase tracking-widest text-[#f2efe9]">
              <span>Watch Full Showreel Compilation</span>
              <span class="text-[#e8a849]">YouTube Master &nearr;</span>
            </span>
          </button>
        </div>
      </div>

      <!-- Bio & Festival Metrics -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div class="lg:col-span-7 space-y-6 scroll-reveal">
          <h2 class="font-display text-3xl sm:text-5xl xl:text-6xl uppercase text-[#f2efe9] leading-[0.98]">
            {{ profile().bioHeading }}
          </h2>
          <div class="space-y-4 text-base sm:text-lg text-[#c7c2b9] leading-relaxed max-w-2xl">
            <p>{{ profile().bioParagraph1 }}</p>
            <p>{{ profile().bioParagraph2 }}</p>
          </div>
          <div class="pt-2">
            <a
              [href]="profile().cvUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/25 text-xs font-mono-tech uppercase tracking-widest text-[#f2efe9] hover:border-[#e8a849] hover:text-[#e8a849] transition-colors"
            >
              Download Director CV (PDF) &nearr;
            </a>
          </div>
        </div>

        <div class="lg:col-span-5 grid grid-cols-2 gap-4 scroll-reveal">
          @for (metric of profile().metrics; track $index) {
            <div class="p-5 rounded-2xl border border-white/10 bg-[#0b0b0d]">
              <div class="font-display text-4xl sm:text-5xl" [style.color]="metric.accentColor">{{ metric.value }}</div>
              <div class="mt-2 text-[11px] font-mono-tech uppercase tracking-wider text-[#8c8881]">{{ metric.label }}</div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class ScreeningRoomComponent {
  readonly profile = input.required<SiteProfile>();
  readonly scrollProgress = input<number>(0);
  readonly playShowreel = output<void>();

  readonly scrollPercent = computed(() => Math.min(100, Math.max(0, this.scrollProgress() * 100)));
  readonly frameString = computed(() =>
    String(Math.max(1, Math.round(this.scrollProgress() * 2400))).padStart(4, '0')
  );

  handleImgError(event: Event): void {
    onImageFallback(event, 'showreel', this.profile().showreelTitle);
  }
}
