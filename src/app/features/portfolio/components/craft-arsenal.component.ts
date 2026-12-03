import { Component, input, signal } from '@angular/core';
import { CraftItem } from '../../../core/models/portfolio.models';
import { onImageFallback } from '../../../core/utils/fallback-canvas';

@Component({
  selector: 'app-craft-arsenal',
  standalone: true,
  template: `
    <section id="sec-06" class="relative py-24 sm:py-32 px-4 sm:px-8 max-w-[1440px] mx-auto">
      <div class="flex items-center justify-between text-xs font-mono-tech uppercase tracking-[0.2em] text-[#8c8881] mb-12">
        <span>Director's Craft &amp; Pipeline Arsenal</span>
        <span class="text-[#f2efe9]">/06</span>
      </div>

      <div class="divide-y divide-white/10 border-t border-b border-white/10">
        @for (item of items(); track item.id; let i = $index) {
          <div
            data-cursor="INSPECT"
            (mouseenter)="showPreview(item)"
            (mousemove)="movePreview($event)"
            (mouseleave)="hoveredItem.set(null)"
            class="scroll-reveal py-7 sm:py-9 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-all duration-300 hover:text-[#e8a849] hover:translate-x-2.5"
          >
            <div class="flex items-baseline gap-4 sm:gap-8">
              <span class="font-mono-tech text-xs text-[#8c8881]">0{{ i + 1 }}</span>
              <h3 class="font-display text-3xl sm:text-5xl md:text-6xl uppercase">{{ item.title }}</h3>
            </div>
            <span class="text-xs sm:text-sm font-mono-tech uppercase tracking-wider text-[#8c8881]">{{ item.toolsText }}</span>
          </div>
        }
      </div>
    </section>

    @if (hoveredItem(); as prev) {
      <div
        aria-hidden="true"
        class="hidden md:block fixed top-0 left-0 w-[300px] pointer-events-none z-45 rounded-xl border border-white/25 bg-[#0b0b0d]/95 p-2.5 shadow-2xl backdrop-blur-md transition-opacity duration-200"
        [style.transform]="'translate3d(' + pos().x + 'px, ' + pos().y + 'px, 0)'"
      >
        <div class="flex items-center justify-between text-[9px] font-mono-tech uppercase tracking-widest text-[#8c8881] mb-1.5 px-1">
          <span>Monitor // Preview</span>
          <span class="text-[#e63946]">&bull; LIVE</span>
        </div>
        <div class="aspect-video rounded-lg overflow-hidden bg-black mb-2">
          <img
            [src]="prev.previewImageUrl"
            [alt]="prev.previewCaption"
            (error)="handleImgError($event, prev.themeKey, prev.title)"
            class="w-full h-full object-cover"
          />
        </div>
        <div class="text-[11px] font-mono-tech uppercase tracking-wider text-[#e8a849] px-1">
          {{ prev.previewCaption }}
        </div>
      </div>
    }
  `,
})
export class CraftArsenalComponent {
  readonly items = input.required<CraftItem[]>();
  readonly hoveredItem = signal<CraftItem | null>(null);
  readonly pos = signal<{ x: number; y: number }>({ x: -400, y: -400 });

  showPreview(item: CraftItem): void {
    this.hoveredItem.set(item);
  }

  movePreview(event: MouseEvent): void {
    const px = Math.min(window.innerWidth - 320, event.clientX + 24);
    const py = Math.max(20, Math.min(window.innerHeight - 220, event.clientY - 90));
    this.pos.set({ x: px, y: py });
  }

  handleImgError(event: Event, theme: string, title: string): void {
    onImageFallback(event, theme, title);
  }
}
