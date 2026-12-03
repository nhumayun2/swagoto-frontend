import { AfterViewInit, Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ProjectItem } from '../../../core/models/portfolio.models';
import { applyDialogLightDismissFallback, onImageFallback } from '../../../core/utils/fallback-canvas';

@Component({
  selector: 'app-screening-modal',
  standalone: true,
  template: `
    <dialog #modalEl closedby="any" aria-labelledby="screening-modal-title" (close)="onDialogClose()">
      <div class="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10 shrink-0">
        <div class="flex items-center gap-3 min-w-0">
          <span class="px-2.5 py-0.5 rounded-full bg-[#e8a849]/15 text-[#e8a849] font-mono-tech text-[11px] uppercase tracking-wider">
            {{ project()?.typeLabel || 'Screening' }}
          </span>
          <span class="font-mono-tech text-xs text-[#8c8881] truncate">{{ project()?.releaseDateLabel }}</span>
        </div>
        <form method="dialog">
          <button
            autofocus
            type="submit"
            value="close"
            class="px-3.5 py-1.5 rounded-full border border-white/20 text-xs font-mono-tech uppercase tracking-wider text-[#f2efe9] hover:border-[#e8a849] hover:text-[#e8a849]"
          >
            Close &times;
          </button>
        </form>
      </div>

      @if (project(); as p) {
        <div class="p-6 sm:p-8 overflow-y-auto space-y-6">
          <h1 id="screening-modal-title" class="font-display text-3xl sm:text-5xl uppercase text-[#f2efe9]">{{ p.title }}</h1>

          <div class="rounded-xl overflow-hidden border border-white/15 bg-black aspect-video relative">
            @if (playingVideo() && safeVideoUrl(); as vidUrl) {
              <iframe
                [src]="vidUrl"
                [title]="p.title + ' video player'"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
                class="w-full h-full border-0"
              ></iframe>
            } @else {
              <img
                [src]="p.images[activeImageIdx()] || p.images[0] || ''"
                [alt]="p.title"
                (error)="handleImgError($event, p.themeKey, p.title)"
                class="w-full h-full object-cover"
              />
              @if (p.youtubeId) {
                <button
                  type="button"
                  (click)="playingVideo.set(true)"
                  class="absolute inset-0 bg-black/35 hover:bg-black/20 flex flex-col items-center justify-center gap-2 transition-colors"
                >
                  <span class="w-16 h-16 rounded-full bg-[#e8a849] text-[#060607] flex items-center justify-center shadow-lg">
                    <svg viewBox="0 0 24 24" class="w-7 h-7 ml-0.5" fill="currentColor"><polygon points="6,4 20,12 6,20" /></svg>
                  </span>
                  <span class="px-3 py-1 rounded-full bg-black/75 text-xs font-mono-tech uppercase tracking-wider text-[#f2efe9]">
                    Play Embedded Film
                  </span>
                </button>
              }
            }
          </div>

          @if (p.images.length > 1) {
            <div class="flex flex-wrap gap-3">
              @for (src of p.images; track $index; let i = $index) {
                <button
                  type="button"
                  (click)="selectStill(i)"
                  class="w-20 h-12 rounded-md overflow-hidden border transition-colors"
                  [class.border-[#e8a849]]="activeImageIdx() === i && !playingVideo()"
                  [class.border-white/25]="activeImageIdx() !== i || playingVideo()"
                >
                  <img [src]="src" [alt]="p.title + ' still ' + (i + 1)" (error)="handleImgError($event, p.themeKey, p.title)" class="w-full h-full object-cover" />
                </button>
              }
            </div>
          }

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div class="md:col-span-2 space-y-3">
              <h2 class="text-xs font-mono-tech uppercase tracking-[0.2em] text-[#8c8881]">Director's Notes</h2>
              <p class="text-sm sm:text-base text-[#d2ccc2] leading-relaxed whitespace-pre-line">{{ p.description }}</p>
            </div>
            <div class="space-y-4 rounded-xl border border-white/10 bg-[#060607] p-4">
              <div>
                <div class="text-[11px] font-mono-tech uppercase tracking-wider text-[#8c8881]">Location</div>
                <div class="text-sm text-[#f2efe9] font-medium mt-0.5">{{ p.location }}</div>
              </div>
              <div>
                <div class="text-[11px] font-mono-tech uppercase tracking-wider text-[#8c8881]">Pipeline Tools</div>
                <div class="flex flex-wrap gap-1.5 mt-1.5">
                  @for (tool of p.tools; track $index) {
                    <span class="px-2.5 py-1 rounded border border-white/15 bg-white/5 text-xs font-mono-tech text-[#f2efe9]">{{ tool }}</span>
                  }
                </div>
              </div>
              @if (p.youtubeId) {
                <a
                  [href]="'https://www.youtube.com/watch?v=' + p.youtubeId"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[#e8a849] hover:underline"
                >
                  Watch on YouTube &nearr;
                </a>
              } @else if (p.externalLink) {
                <a
                  [href]="p.externalLink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[#e8a849] hover:underline"
                >
                  {{ p.externalLabel || 'External Link' }} &nearr;
                </a>
              }
            </div>
          </div>
        </div>
      }
    </dialog>
  `,
})
export class ScreeningModalComponent implements AfterViewInit {
  private readonly sanitizer = inject(DomSanitizer);

  @ViewChild('modalEl') modalEl!: ElementRef<HTMLDialogElement>;

  readonly project = signal<ProjectItem | null>(null);
  readonly activeImageIdx = signal(0);
  readonly playingVideo = signal(false);

  safeVideoUrl(): SafeResourceUrl | null {
    const id = this.project()?.youtubeId;
    if (!id) return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${id}?autoplay=1`);
  }

  ngAfterViewInit(): void {
    applyDialogLightDismissFallback(this.modalEl.nativeElement);
  }

  open(proj: ProjectItem): void {
    this.project.set(proj);
    this.activeImageIdx.set(0);
    this.playingVideo.set(false);
    this.modalEl.nativeElement.showModal();
  }

  selectStill(idx: number): void {
    this.playingVideo.set(false);
    this.activeImageIdx.set(idx);
  }

  onDialogClose(): void {
    this.modalEl.nativeElement.returnValue = '';
    this.playingVideo.set(false);
  }

  handleImgError(event: Event, theme: string, title: string): void {
    onImageFallback(event, theme, title);
  }
}
