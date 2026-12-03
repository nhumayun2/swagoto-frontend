import { Component, inject, input, output, signal } from '@angular/core';
import { MotionService } from '../../../core/services/motion.service';

@Component({
  selector: 'app-clapper-preloader',
  standalone: true,
  template: `
    @if (!hidden()) {
      <div
        role="region"
        aria-label="Director slate preloader"
        class="fixed inset-0 z-90 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_45%,#161311_0%,#060607_72%)] transition-[clip-path,opacity] duration-850 ease-[cubic-bezier(0.16,1,0.3,1)]"
        [style.clip-path]="exiting() ? 'inset(50% 0% 50% 0%)' : 'inset(0% 0% 0% 0%)'"
        [class.pointer-events-none]="exiting()"
      >
        <div class="max-w-lg w-full px-6 flex flex-col items-center text-center gap-7">
          <div class="text-[11px] font-mono-tech uppercase tracking-[0.28em] text-[#8c8881]">
            Scene 01 // Screening Room Entry
          </div>

          <button
            type="button"
            data-cursor="ACTION!"
            aria-label="Slap the director clapperboard to enter the portfolio"
            (click)="enter(true)"
            class="group relative w-full max-w-[340px] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a849] rounded-xl"
          >
            <div
              class="h-8 w-full rounded-t-md border-2 border-[#f2efe9]/85 clapper-stripes shadow-lg relative origin-[12px_100%] transition-transform"
              [class.duration-280]="!slapped()"
              [class.duration-100]="slapped()"
              [class.-rotate-16]="!slapped()"
              [class.group-hover:-rotate-24]="!slapped()"
              [class.rotate-0]="slapped()"
            >
              <span class="absolute left-2.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#e63946] border border-black"></span>
            </div>

            <div class="rounded-b-xl border-2 border-t-0 border-[#f2efe9]/85 bg-[#0f0f12] p-5 space-y-4 shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
              <div class="flex items-center justify-between border-b border-white/15 pb-3">
                <div>
                  <div class="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8c8881]">Production</div>
                  <div class="text-base sm:text-lg font-extrabold tracking-tight uppercase text-[#f2efe9]">{{ directorName() }}</div>
                </div>
                <div class="text-right">
                  <div class="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#8c8881]">Take</div>
                  <div class="font-mono-tech text-lg font-bold text-[#e8a849]">{{ takeLabel() }}</div>
                </div>
              </div>

              <div class="grid grid-cols-3 gap-2 border-b border-white/15 pb-3 text-[11px] font-mono-tech uppercase">
                <div>
                  <span class="block text-[9px] text-[#8c8881]">Director</span>
                  <span class="text-[#f2efe9]">S. Mahbub</span>
                </div>
                <div>
                  <span class="block text-[9px] text-[#8c8881]">FPS</span>
                  <span class="text-[#f2efe9]">24.00</span>
                </div>
                <div>
                  <span class="block text-[9px] text-[#8c8881]">Format</span>
                  <span class="text-[#f2efe9]">3D / Blender</span>
                </div>
              </div>

              <div class="flex items-center justify-between pt-1">
                <span class="text-xs font-mono-tech uppercase tracking-[0.18em] text-[#e8a849]">
                  {{ slapped() ? 'ACTION — ROLLING!' : 'Click Slate — Action' }}
                </span>
                <span class="px-2.5 py-1 rounded bg-[#e63946] text-[10px] font-mono-tech font-bold uppercase tracking-widest text-white group-hover:brightness-110">
                  SLAP &rarr;
                </span>
              </div>
            </div>
          </button>

          <button
            type="button"
            (click)="enter(false)"
            class="text-xs font-mono-tech uppercase tracking-[0.2em] text-[#8c8881] hover:text-[#f2efe9] underline underline-offset-4 transition-colors"
          >
            Skip Slate &rarr;
          </button>
        </div>
      </div>
    }

    <div
      aria-hidden="true"
      class="fixed inset-0 z-95 bg-[#f2efe9]/14 pointer-events-none transition-opacity duration-150"
      [class.opacity-100]="shutterPulse()"
      [class.opacity-0]="!shutterPulse()"
    ></div>
  `,
})
export class ClapperPreloaderComponent {
  private readonly motion = inject(MotionService);

  readonly directorName = input<string>('Swagoto Mahbub');
  readonly entered = output<void>();

  readonly hidden = signal(false);
  readonly exiting = signal(false);
  readonly slapped = signal(false);
  readonly shutterPulse = signal(false);
  readonly takeCount = signal(1);

  takeLabel(): string {
    return String(this.takeCount()).padStart(2, '0');
  }

  enter(withSlap: boolean): void {
    if (this.exiting()) return;
    if (withSlap && !this.motion.motionPaused()) {
      this.slapped.set(true);
      setTimeout(() => {
        this.shutterPulse.set(true);
        setTimeout(() => this.shutterPulse.set(false), 120);
        this.exiting.set(true);
        this.entered.emit();
      }, 150);
      setTimeout(() => this.hidden.set(true), 1000);
    } else {
      this.exiting.set(true);
      this.entered.emit();
      setTimeout(() => this.hidden.set(true), 850);
    }
  }

  replay(): void {
    this.takeCount.update((n) => n + 1);
    this.slapped.set(false);
    this.exiting.set(false);
    this.hidden.set(false);
  }
}
